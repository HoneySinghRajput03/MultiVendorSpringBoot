package com.ecommerce.multivendor.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.ecommerce.multivendor.dto.ProductDTO;
import com.ecommerce.multivendor.entity.Category;
import com.ecommerce.multivendor.entity.Product;
import com.ecommerce.multivendor.repository.CategoryRepository;
import com.ecommerce.multivendor.repository.ProductRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;

@Service
public class ProductService {

	@Autowired
	private ProductRepository repo;

	@Autowired
	private CategoryRepository categoryRepo;

	public ProductDTO addProduct(ProductDTO dto) {

		Category category = categoryRepo.findById(dto.getCategoryId())
				.orElseThrow(() -> new RuntimeException("Category not found : " + dto.getCategoryId()));

		Product product = new Product();

		product.setProductName(dto.getProductName());
		product.setPrice(dto.getPrice());
		product.setStock(dto.getStock());
		product.setDescription(dto.getDescription());
		product.setImageUrl(dto.getImageUrl());
		product.setCategory(category);

		Product saved = repo.save(product);

		return toDTO(saved);
	}

	public Page<ProductDTO> getAllProducts(int page, int size) {

		Pageable pageable = PageRequest.of(page, size);

		Page<Product> products = repo.findAll(pageable);

		return products.map(this::toDTO);
	}
	
	
	public Page<ProductDTO> searchProducts(String keyword, int page, int size) {

		Pageable pageable = PageRequest.of(page, size);

		Page<Product> products =
				repo.findByProductNameContainingIgnoreCase(keyword, pageable);

		return products.map(this::toDTO);
	}
	

	@Cacheable(value = "products", key = "#id")
	public ProductDTO getOneProduct(Long id) {

		Product product = repo.findById(id).orElseThrow(() -> new RuntimeException("Product not found : " + id));

		return toDTO(product);
	}

	@CachePut(value = "products", key = "#id")
	public ProductDTO updateProduct(Long id, ProductDTO dto) {

		Product product = repo.findById(id).orElseThrow(() -> new RuntimeException("Product not found : " + id));

		Category category = categoryRepo.findById(dto.getCategoryId())
				.orElseThrow(() -> new RuntimeException("Category not found : " + dto.getCategoryId()));

		product.setProductName(dto.getProductName());
		product.setPrice(dto.getPrice());
		product.setStock(dto.getStock());
		product.setDescription(dto.getDescription());
		product.setCategory(category);

		Product updated = repo.save(product);

		return toDTO(updated);
	}

	private ProductDTO toDTO(Product product) {
		ProductDTO dto = new ProductDTO();

		dto.setId(product.getId());
		dto.setProductName(product.getProductName());
		dto.setPrice(product.getPrice());
		dto.setStock(product.getStock());
		dto.setDescription(product.getDescription());
		dto.setImageUrl(product.getImageUrl());

		if (product.getCategory() != null) {
			dto.setCategoryId(product.getCategory().getId());
			try {
				dto.setCategoryName(product.getCategory().getCategoryName());
			} catch (EntityNotFoundException ex) {
				dto.setCategoryName(null);
			}
		}

		return dto;
	}

	@CacheEvict(value = "products", key = "#id")
	public void deleteProduct(Long id) {

		Product product = repo.findById(id).orElseThrow(() -> new RuntimeException("Product not found : " + id));

		repo.delete(product);
	}

}