package com.ecommerce.multivendor.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.ecommerce.multivendor.dto.WishlistDTO;
import com.ecommerce.multivendor.service.WishlistService;

@RestController
@RequestMapping("/wishlist")
public class WishlistController {

	@Autowired
	private WishlistService service;

	@GetMapping("/me")
	public ResponseEntity<List<WishlistDTO>> getMyWishlist(Authentication authentication) {
		return ResponseEntity.ok(service.getWishlistForUser(authentication.getName()));
	}

	@PostMapping("/{productId}")
	public ResponseEntity<WishlistDTO> addToWishlist(
			Authentication authentication,
			@PathVariable Long productId) {
		return ResponseEntity.ok(service.addToWishlist(authentication.getName(), productId));
	}

	@DeleteMapping("/{productId}")
	public ResponseEntity<String> removeFromWishlist(
			Authentication authentication,
			@PathVariable Long productId) {
		service.removeFromWishlist(authentication.getName(), productId);
		return ResponseEntity.ok("Removed from wishlist");
	}
}
