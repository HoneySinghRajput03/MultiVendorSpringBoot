package com.ecommerce.multivendor.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ecommerce.multivendor.dto.CustomerProfileDTO;
import com.ecommerce.multivendor.service.CustomerProfileService;

@RestController
@RequestMapping("/customerProfile")
public class CustomerProfileController {

	@Autowired
	private CustomerProfileService service;

	@PostMapping
	public ResponseEntity<CustomerProfileDTO> addCustomerProfile(@RequestBody CustomerProfileDTO dto) {

		return ResponseEntity.ok(service.addCustomerProfile(dto));
	}

	@GetMapping
	public ResponseEntity<Page<CustomerProfileDTO>> getAllCustomerProfiles(@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "5") int size) {

		return ResponseEntity.ok(service.getAllCustomerProfiles(page, size));
	}

	@GetMapping("/{id}")
	public ResponseEntity<CustomerProfileDTO> getOneCustomerProfile(@PathVariable Long id) {

		return ResponseEntity.ok(service.getOneCustomerProfile(id));
	}

	@PutMapping("/{id}")
	public ResponseEntity<CustomerProfileDTO> updateCustomerProfile(@PathVariable Long id,
			@RequestBody CustomerProfileDTO dto) {

		return ResponseEntity.ok(service.updateCustomerProfile(id, dto));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteCustomerProfile(@PathVariable Long id) {

		service.deleteCustomerProfile(id);

		return ResponseEntity.ok("Customer Profile Deleted Successfully");
	}
}