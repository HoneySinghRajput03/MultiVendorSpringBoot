package com.ecommerce.multivendor.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.ecommerce.multivendor.dto.CategoryDTO;
import com.ecommerce.multivendor.entity.Category;
import com.ecommerce.multivendor.repository.CategoryRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;

@Service
public class CategoryService {

	@Autowired
	private CategoryRepository repo;

	public CategoryDTO addCategory(CategoryDTO dto) {

		Category category = new Category();

		category.setCategoryName(dto.getCategoryName());
		category.setDescription(dto.getDescription());

		Category saved = repo.save(category);

		CategoryDTO response = new CategoryDTO();

		response.setId(saved.getId());
		response.setCategoryName(saved.getCategoryName());
		response.setDescription(saved.getDescription());

		return response;
	}

	public Page<CategoryDTO> getAllCategories(int page, int size) {

		Pageable pageable = PageRequest.of(page, size);

		Page<Category> categories = repo.findAll(pageable);

		return categories.map(category -> {

			CategoryDTO dto = new CategoryDTO();

			dto.setId(category.getId());
			dto.setCategoryName(category.getCategoryName());
			dto.setDescription(category.getDescription());

			return dto;
		});
	}

	@Cacheable(value = "categories", key = "#id")
	public CategoryDTO getOneCategory(Long id) {

		Category category = repo.findById(id).orElseThrow(() -> new RuntimeException("Category not found : " + id));

		CategoryDTO dto = new CategoryDTO();

		dto.setId(category.getId());
		dto.setCategoryName(category.getCategoryName());
		dto.setDescription(category.getDescription());

		return dto;
	}

	@CachePut(value = "categories", key = "#id")
	public CategoryDTO updateCategory(Long id, CategoryDTO dto) {

		Category category = repo.findById(id).orElseThrow(() -> new RuntimeException("Category not found : " + id));

		category.setCategoryName(dto.getCategoryName());
		category.setDescription(dto.getDescription());

		Category updated = repo.save(category);

		CategoryDTO response = new CategoryDTO();

		response.setId(updated.getId());
		response.setCategoryName(updated.getCategoryName());
		response.setDescription(updated.getDescription());

		return response;
	}

	public Page<CategoryDTO> searchCategories(String keyword, int page, int size) {

		Pageable pageable = PageRequest.of(page, size);

		Page<Category> categories = repo
				.findByCategoryNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(keyword, keyword, pageable);

		return categories.map(category -> {

			CategoryDTO dto = new CategoryDTO();

			dto.setId(category.getId());
			dto.setCategoryName(category.getCategoryName());
			dto.setDescription(category.getDescription());

			return dto;
		});
	}

	@CacheEvict(value = "categories", key = "#id")
	public void deleteCategory(Long id) {

		Category category = repo.findById(id).orElseThrow(() -> new RuntimeException("Category not found : " + id));

		repo.delete(category);
	}
}