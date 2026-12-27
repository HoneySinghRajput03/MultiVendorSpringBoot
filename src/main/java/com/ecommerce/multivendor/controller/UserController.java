package com.ecommerce.multivendor.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ecommerce.multivendor.dto.UserDTO;
import com.ecommerce.multivendor.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/users")
public class UserController {

	@Autowired
	private UserService service;

	@PostMapping
	public ResponseEntity<UserDTO> addUser(@Valid @RequestBody UserDTO dto) {
		return ResponseEntity.ok(service.addUser(dto));
	}

	@GetMapping
	public ResponseEntity<Page<UserDTO>> getAllUsers(
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "5") int size) {
		return ResponseEntity.ok(service.getAllUsers(page, size));
	}

	@GetMapping("/search")
	public ResponseEntity<Page<UserDTO>> searchUsers(
			@RequestParam String keyword,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "5") int size) {
		return ResponseEntity.ok(service.searchUsers(keyword, page, size));
	}

	@GetMapping("/{id}")
	public ResponseEntity<UserDTO> getOneUser(@PathVariable Long id) {
		return ResponseEntity.ok(service.getOneUser(id));
	}

	@PutMapping("/{id}")
	public ResponseEntity<UserDTO> updateUser(@PathVariable Long id, @Valid @RequestBody UserDTO dto) {
		return ResponseEntity.ok(service.updateUser(id, dto));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteUser(@PathVariable Long id) {
		service.deleteUser(id);
		return ResponseEntity.ok("User Deleted Successfully");
	}

}
