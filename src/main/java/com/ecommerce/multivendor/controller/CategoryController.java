package com.ecommerce.multivendor.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ecommerce.multivendor.dto.CategoryDTO;
import com.ecommerce.multivendor.service.CategoryService;

@RestController
@RequestMapping("/categories")
public class CategoryController {

	@Autowired
	private CategoryService service;

	@PostMapping
	public ResponseEntity<CategoryDTO> addCategory(@RequestBody CategoryDTO dto) {

		return ResponseEntity.ok(service.addCategory(dto));
	}

	@GetMapping
	public ResponseEntity<Page<CategoryDTO>> getAllCategories(@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "5") int size) {

		return ResponseEntity.ok(service.getAllCategories(page, size));
	}

	@GetMapping("/search")
	public ResponseEntity<Page<CategoryDTO>> searchCategories(
	        @RequestParam String keyword,
	        @RequestParam(defaultValue = "0") int page,
	        @RequestParam(defaultValue = "5") int size) {

	    return ResponseEntity.ok(service.searchCategories(keyword, page, size));
	}
	
	@GetMapping("/{id}")
	public ResponseEntity<CategoryDTO> getOneCategory(@PathVariable Long id) {

		return ResponseEntity.ok(service.getOneCategory(id));
	}

	@PutMapping("/{id}")
	public ResponseEntity<CategoryDTO> updateCategory(@PathVariable Long id, @RequestBody CategoryDTO dto) {

		return ResponseEntity.ok(service.updateCategory(id, dto));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteCategory(@PathVariable Long id) {

		service.deleteCategory(id);

		return ResponseEntity.ok("Category Deleted Successfully");
	}
}