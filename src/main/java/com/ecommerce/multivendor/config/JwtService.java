package com.ecommerce.multivendor.config;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * Lightweight, standards-compliant HS256 JWT service using JDK javax.crypto.Mac.
 * Never hardcodes secrets: reads JWT_SECRET from environment. If absent (local dev/tests),
 * generates a cryptographically strong ephemeral secret at startup.
 */
@Service
public class JwtService {

	private static final Logger log = LoggerFactory.getLogger(JwtService.class);
	private static final String HEADER_JSON = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";
	private static final Base64.Encoder B64_ENC = Base64.getUrlEncoder().withoutPadding();
	private static final Base64.Decoder B64_DEC = Base64.getUrlDecoder();

	private final byte[] secretKey;
	private final long expirationSeconds;
	private final ObjectMapper objectMapper = new ObjectMapper();

	public JwtService(
			@Value("${JWT_SECRET:}") String configuredSecret,
			@Value("${JWT_EXPIRATION_SECONDS:86400}") long expirationSeconds) {
		this.expirationSeconds = expirationSeconds;
		if (configuredSecret != null && !configuredSecret.isBlank()) {
			byte[] raw = configuredSecret.trim().getBytes(StandardCharsets.UTF_8);
			if (raw.length < 32) {
				try {
					this.secretKey = MessageDigest.getInstance("SHA-256").digest(raw);
				} catch (Exception e) {
					throw new IllegalStateException("Failed to derive JWT key", e);
				}
			} else {
				this.secretKey = raw;
			}
		} else {
			byte[] generated = new byte[32];
			new SecureRandom().nextBytes(generated);
			this.secretKey = generated;
			log.warn("[Security] JWT_SECRET env var not set; using ephemeral key (tokens reset on restart). Set JWT_SECRET in production.");
		}
	}

	public String generateToken(Long userId, String email, String role) {
		try {
			long now = Instant.now().getEpochSecond();
			long exp = now + expirationSeconds;
			Map<String, Object> payload = Map.of(
					"sub", email,
					"uid", userId,
					"role", role,
					"iat", now,
					"exp", exp
			);
			String encodedHeader = B64_ENC.encodeToString(HEADER_JSON.getBytes(StandardCharsets.UTF_8));
			String encodedPayload = B64_ENC.encodeToString(objectMapper.writeValueAsBytes(payload));
			String signingInput = encodedHeader + "." + encodedPayload;
			String signature = sign(signingInput);
			return signingInput + "." + signature;
		} catch (Exception ex) {
			throw new IllegalStateException("Failed to generate JWT token", ex);
		}
	}

	@SuppressWarnings("unchecked")
	public Map<String, Object> parseAndValidate(String token) {
		if (token == null || token.isBlank()) {
			return null;
		}
		String[] parts = token.split("\\.");
		if (parts.length != 3) {
			return null;
		}
		String signingInput = parts[0] + "." + parts[1];
		String expectedSig = sign(signingInput);
		if (!MessageDigest.isEqual(
				expectedSig.getBytes(StandardCharsets.UTF_8),
				parts[2].getBytes(StandardCharsets.UTF_8))) {
			return null;
		}
		try {
			byte[] jsonBytes = B64_DEC.decode(parts[1]);
			Map<String, Object> claims = objectMapper.readValue(jsonBytes, Map.class);
			Object expObj = claims.get("exp");
			if (!(expObj instanceof Number expNum)) {
				return null;
			}
			if (Instant.now().getEpochSecond() > expNum.longValue()) {
				return null;
			}
			return claims;
		} catch (Exception ex) {
			return null;
		}
	}

	private String sign(String data) {
		try {
			Mac mac = Mac.getInstance("HmacSHA256");
			mac.init(new SecretKeySpec(secretKey, "HmacSHA256"));
			return B64_ENC.encodeToString(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
		} catch (Exception ex) {
			throw new IllegalStateException("Failed to sign JWT", ex);
		}
	}
}
