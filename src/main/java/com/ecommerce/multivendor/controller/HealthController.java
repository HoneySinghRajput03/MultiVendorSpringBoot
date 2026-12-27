package com.ecommerce.multivendor.controller;

import java.sql.Connection;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

	@Autowired
	private DataSource dataSource;

	@GetMapping("/health")
	public ResponseEntity<Map<String, Object>> health() {
		Map<String, Object> body = new LinkedHashMap<>();
		body.put("service", "multivendor");
		body.put("timestamp", LocalDateTime.now());

		try (Connection connection = dataSource.getConnection()) {
			boolean valid = connection.isValid(3);
			body.put("status", valid ? "UP" : "DOWN");
			body.put("database", valid ? "UP" : "DOWN");
			return ResponseEntity.status(valid ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE).body(body);
		} catch (Exception ex) {
			body.put("status", "DOWN");
			body.put("database", "DOWN");
			body.put("error", ex.getMessage());
			return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(body);
		}
	}
}
