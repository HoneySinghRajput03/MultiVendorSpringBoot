package com.ecommerce.multivendor.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ecommerce.multivendor.dto.AnalyticsDTO;
import com.ecommerce.multivendor.dto.CategoryDTO;
import com.ecommerce.multivendor.dto.ProductDTO;
import com.ecommerce.multivendor.dto.VendorDTO;
import com.ecommerce.multivendor.entity.VendorStatus;
import com.ecommerce.multivendor.service.AnalyticsService;
import com.ecommerce.multivendor.service.CategoryService;
import com.ecommerce.multivendor.service.ProductService;
import com.ecommerce.multivendor.service.VendorService;

@RestController
@RequestMapping("/admin")
public class AdminController {

	@Autowired
	private VendorService vendorService;

	@Autowired
	private ProductService productService;

	@Autowired
	private CategoryService categoryService;

	@Autowired
	private AnalyticsService analyticsService;

	// ---- Platform Analytics ----
	@GetMapping("/analytics")
	public ResponseEntity<AnalyticsDTO> getAnalytics() {
		return ResponseEntity.ok(analyticsService.getAdminAnalytics());
	}

	// ---- Vendor Management ----
	@GetMapping("/vendors")
	public ResponseEntity<Page<VendorDTO>> getAllVendors(
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "20") int size) {
		return ResponseEntity.ok(vendorService.getAllVendors(page, size));
	}

	@PatchMapping("/vendors/{vendorId}/status")
	public ResponseEntity<VendorDTO> updateVendorStatus(
			@PathVariable Long vendorId,
			@RequestParam VendorStatus status) {
		return ResponseEntity.ok(vendorService.updateVendorStatus(vendorId, status));
	}

	// ---- Product Visibility & Soft-Delete Management ----
	@GetMapping("/products")
	public ResponseEntity<Page<ProductDTO>> getAllProductsIncludingDeleted(
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "20") int size) {
		return ResponseEntity.ok(productService.getAllProductsIncludingDeleted(page, size));
	}

	@GetMapping("/products/inactive")
	public ResponseEntity<Page<ProductDTO>> getInactiveProducts(
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "20") int size) {
		return ResponseEntity.ok(productService.getInactiveProducts(page, size));
	}

	@PutMapping("/products/{productId}/restore")
	public ResponseEntity<ProductDTO> restoreProduct(@PathVariable Long productId) {
		return ResponseEntity.ok(productService.restoreProduct(productId));
	}

	@PatchMapping("/products/{productId}/availability")
	public ResponseEntity<ProductDTO> updateProductAvailability(
			@PathVariable Long productId,
			@RequestParam boolean active) {
		return ResponseEntity.ok(productService.setProductAvailability(productId, active));
	}

	// ---- Category Management ----
	@GetMapping("/categories")
	public ResponseEntity<Page<CategoryDTO>> getAllCategories(
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "20") int size) {
		return ResponseEntity.ok(categoryService.getAllCategories(page, size));
	}

	@PostMapping("/categories")
	public ResponseEntity<CategoryDTO> addCategory(@RequestBody CategoryDTO dto) {
		return ResponseEntity.ok(categoryService.addCategory(dto));
	}

	@PutMapping("/categories/{id}")
	public ResponseEntity<CategoryDTO> updateCategory(@PathVariable Long id, @RequestBody CategoryDTO dto) {
		return ResponseEntity.ok(categoryService.updateCategory(id, dto));
	}

	@DeleteMapping("/categories/{id}")
	public ResponseEntity<String> deleteCategory(@PathVariable Long id) {
		categoryService.deleteCategory(id);
		return ResponseEntity.ok("Category Deleted Successfully");
	}
}
