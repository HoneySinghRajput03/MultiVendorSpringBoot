package com.ecommerce.multivendor.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ecommerce.multivendor.dto.BulkProductResultDTO;
import com.ecommerce.multivendor.dto.ProductDTO;
import com.ecommerce.multivendor.service.BulkProductService;
import com.ecommerce.multivendor.service.ProductService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/products")
public class ProductController {

	@Autowired
	private ProductService service;

	@Autowired
	private BulkProductService bulkService;

	@PostMapping
	public ResponseEntity<ProductDTO> addProduct(@Valid @RequestBody ProductDTO dto) {
		return ResponseEntity.ok(service.addProduct(dto));
	}

	@PostMapping("/bulk")
	public ResponseEntity<BulkProductResultDTO> bulkInsertProducts(@RequestBody List<ProductDTO> products) {
		return ResponseEntity.ok(bulkService.bulkInsertProducts(products));
	}

	@PutMapping("/bulk")
	public ResponseEntity<BulkProductResultDTO> bulkUpdateProducts(@RequestBody List<ProductDTO> products) {
		return ResponseEntity.ok(bulkService.bulkUpdateProducts(products));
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

	@GetMapping("/filter")
	public ResponseEntity<Page<ProductDTO>> filterProducts(
			@RequestParam(required = false) Long categoryId,
			@RequestParam(required = false) Double minPrice,
			@RequestParam(required = false) Double maxPrice,
			@RequestParam(required = false) String keyword,
			@RequestParam(defaultValue = "newest") String sort,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "12") int size) {
		return ResponseEntity.ok(service.filterProducts(categoryId, minPrice, maxPrice, keyword, sort, page, size));
	}

	@GetMapping("/{id}")
	public ResponseEntity<ProductDTO> getOneProduct(@PathVariable Long id) {
		return ResponseEntity.ok(service.getOneProduct(id));
	}

	@PutMapping("/{id}")
	public ResponseEntity<ProductDTO> updateProduct(
			@PathVariable Long id,
			@Valid @RequestBody ProductDTO dto) {
		return ResponseEntity.ok(service.updateProduct(id, dto));
	}

	@PutMapping("/{id}/restore")
	public ResponseEntity<ProductDTO> restoreProduct(@PathVariable Long id) {
		return ResponseEntity.ok(service.restoreProduct(id));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteProduct(@PathVariable Long id) {
		service.deleteProduct(id);
		return ResponseEntity.ok("Product Deleted Successfully");
	}
}
