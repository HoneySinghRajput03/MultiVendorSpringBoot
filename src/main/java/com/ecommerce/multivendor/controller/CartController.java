package com.ecommerce.multivendor.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ecommerce.multivendor.dto.CartDTO;
import com.ecommerce.multivendor.service.CartService;

@RestController
@RequestMapping("/carts")
public class CartController {

	@Autowired
	private CartService service;

	@PostMapping
	public ResponseEntity<CartDTO> addCart(@RequestBody CartDTO dto) {

		return ResponseEntity.ok(service.addCart(dto));
	}

	@GetMapping
	public ResponseEntity<Page<CartDTO>> getAllCarts(@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "5") int size) {

		return ResponseEntity.ok(service.getAllCarts(page, size));
	}

	@GetMapping("/{id}")
	public ResponseEntity<CartDTO> getOneCart(@PathVariable Long id) {

		return ResponseEntity.ok(service.getOneCart(id));
	}

	@PutMapping("/{id}")
	public ResponseEntity<CartDTO> updateCart(@PathVariable Long id, @RequestBody CartDTO dto) {

		return ResponseEntity.ok(service.updateCart(id, dto));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteCart(@PathVariable Long id) {

		service.deleteCart(id);

		return ResponseEntity.ok("Cart Deleted Successfully");
	}
	
	
	
	
}