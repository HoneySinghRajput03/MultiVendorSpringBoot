package com.ecommerce.multivendor.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ecommerce.multivendor.dto.ProductDTO;
import com.ecommerce.multivendor.service.ProductService;

@RestController
@RequestMapping("/products")
@CrossOrigin(origins = "http://localhost:5173")
public class ProductController {

	@Autowired
	private ProductService service;

	@PostMapping
	public ResponseEntity<ProductDTO> addProduct(@RequestBody ProductDTO dto) {

		return ResponseEntity.ok(service.addProduct(dto));
	}

	@GetMapping
	public ResponseEntity<Page<ProductDTO>> getAllProducts(
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "5") int size) {

		return ResponseEntity.ok(service.getAllProducts(page, size));
	}

	@GetMapping("/search")
	public ResponseEntity<Page<ProductDTO>> searchProducts(
			@RequestParam String keyword,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "5") int size) {

		return ResponseEntity.ok(service.searchProducts(keyword, page, size));
	}

	@GetMapping("/{id}")
	public ResponseEntity<ProductDTO> getOneProduct(@PathVariable Long id) {

		return ResponseEntity.ok(service.getOneProduct(id));
	}

	@PutMapping("/{id}")
	public ResponseEntity<ProductDTO> updateProduct(
			@PathVariable Long id,
			@RequestBody ProductDTO dto) {

		return ResponseEntity.ok(service.updateProduct(id, dto));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteProduct(@PathVariable Long id) {

		service.deleteProduct(id);

		return ResponseEntity.ok("Product Deleted Successfully");
	}
}