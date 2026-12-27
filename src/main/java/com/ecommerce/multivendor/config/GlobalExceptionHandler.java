package com.ecommerce.multivendor.config;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(IllegalArgumentException.class)
	public ResponseEntity<Map<String, Object>> handleIllegalArgumentException(IllegalArgumentException ex) {
		Map<String, Object> body = new HashMap<>();
		body.put("timestamp", LocalDateTime.now());
		body.put("status", HttpStatus.BAD_REQUEST.value());
		body.put("error", "Bad Request");
		body.put("message", ex.getMessage());

		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<Map<String, Object>> handleDataIntegrityViolationException(DataIntegrityViolationException ex) {
		Map<String, Object> body = new HashMap<>();
		body.put("timestamp", LocalDateTime.now());
		body.put("status", HttpStatus.BAD_REQUEST.value());
		body.put("error", "Bad Request");

		String msg = ex.getMessage();
		if (msg != null && (msg.contains("UKn09rrji29tedrsrsmxkh9a2ec") || msg.toLowerCase().contains("first_name") || msg.toLowerCase().contains("firstname"))) {
			body.put("message", "This name is already in use.");
		} else if (msg != null && (msg.toLowerCase().contains("email"))) {
			body.put("message", "Email is already registered.");
		} else {
			body.put("message", "This value is already in use by another account.");
		}

		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
	}
}
