package com.ecommerce.multivendor.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ecommerce.multivendor.dto.AnalyticsDTO;
import com.ecommerce.multivendor.dto.OrderDTO;
import com.ecommerce.multivendor.dto.ProductDTO;
import com.ecommerce.multivendor.dto.VendorDTO;
import com.ecommerce.multivendor.service.AnalyticsService;
import com.ecommerce.multivendor.service.VendorService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/vendors")
public class VendorController {

	@Autowired
	private VendorService service;

	@Autowired
	private AnalyticsService analyticsService;

	@GetMapping("/{vendorId}/analytics")
	public ResponseEntity<AnalyticsDTO> getVendorAnalytics(@PathVariable Long vendorId) {
		return ResponseEntity.ok(analyticsService.getVendorAnalytics(vendorId));
	}

	@PostMapping("/register")
	public ResponseEntity<VendorDTO> registerVendor(@Valid @RequestBody VendorDTO dto) {
		return ResponseEntity.ok(service.registerVendor(dto));
	}

	@GetMapping
	public ResponseEntity<Page<VendorDTO>> getAllVendors(
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "10") int size) {
		return ResponseEntity.ok(service.getAllVendors(page, size));
	}

	@GetMapping("/search")
	public ResponseEntity<Page<VendorDTO>> searchVendors(
			@RequestParam String keyword,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "10") int size) {
		return ResponseEntity.ok(service.searchVendors(keyword, page, size));
	}

	@GetMapping("/{id}")
	public ResponseEntity<VendorDTO> getVendorProfile(@PathVariable Long id) {
		return ResponseEntity.ok(service.getVendorById(id));
	}

	@PutMapping("/{id}")
	public ResponseEntity<VendorDTO> updateVendorProfile(
			@PathVariable Long id,
			@Valid @RequestBody VendorDTO dto) {
		return ResponseEntity.ok(service.updateVendor(id, dto));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteVendor(@PathVariable Long id) {
		service.deleteVendor(id);
		return ResponseEntity.ok("Vendor Deleted Successfully");
	}

	@PostMapping("/{vendorId}/products")
	public ResponseEntity<ProductDTO> addVendorProduct(
			@PathVariable Long vendorId,
			@Valid @RequestBody ProductDTO dto) {
		return ResponseEntity.ok(service.addVendorProduct(vendorId, dto));
	}

	@GetMapping("/{vendorId}/products")
	public ResponseEntity<Page<ProductDTO>> getVendorProducts(
			@PathVariable Long vendorId,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "10") int size) {
		return ResponseEntity.ok(service.getVendorProducts(vendorId, page, size));
	}

	@PatchMapping("/{vendorId}/products/{productId}/inventory")
	public ResponseEntity<ProductDTO> updateVendorInventory(
			@PathVariable Long vendorId,
			@PathVariable Long productId,
			@RequestParam(required = false) Integer stock,
			@RequestParam(required = false) Double price) {
		return ResponseEntity.ok(service.updateVendorProductInventory(vendorId, productId, stock, price));
	}

	@GetMapping("/{vendorId}/orders")
	public ResponseEntity<List<OrderDTO>> getVendorOrders(@PathVariable Long vendorId) {
		return ResponseEntity.ok(service.getVendorOrders(vendorId));
	}
}
