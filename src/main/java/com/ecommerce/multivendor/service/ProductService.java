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

		ProductDTO response = new ProductDTO();

		response.setId(saved.getId());
		response.setProductName(saved.getProductName());
		response.setPrice(saved.getPrice());
		response.setStock(saved.getStock());
		response.setDescription(saved.getDescription());
		response.setCategoryId(saved.getCategory().getId());
		response.setCategoryName(saved.getCategory().getCategoryName());
		response.setImageUrl(saved.getImageUrl());


		return response;
	}

	public Page<ProductDTO> getAllProducts(int page, int size) {

		Pageable pageable = PageRequest.of(page, size);

		Page<Product> products = repo.findAll(pageable);

		return products.map(product -> {

			ProductDTO dto = new ProductDTO();

			dto.setId(product.getId());
			dto.setProductName(product.getProductName());
			dto.setPrice(product.getPrice());
			dto.setStock(product.getStock());
			dto.setDescription(product.getDescription());
			dto.setCategoryId(product.getCategory().getId());
			dto.setCategoryName(product.getCategory().getCategoryName());
		    dto.setImageUrl(product.getImageUrl());
			return dto;
		});
	}
	
	
	public Page<ProductDTO> searchProducts(String keyword, int page, int size) {

		Pageable pageable = PageRequest.of(page, size);

		Page<Product> products =
				repo.findByProductNameContainingIgnoreCase(keyword, pageable);

		return products.map(product -> {

			ProductDTO dto = new ProductDTO();

			dto.setId(product.getId());
			dto.setProductName(product.getProductName());
			dto.setPrice(product.getPrice());
			dto.setStock(product.getStock());
			dto.setDescription(product.getDescription());
			dto.setImageUrl(product.getImageUrl());
			dto.setCategoryId(product.getCategory().getId());
			dto.setCategoryName(product.getCategory().getCategoryName());

			return dto;
		});
	}
	

	@Cacheable(value = "products", key = "#id")
	public ProductDTO getOneProduct(Long id) {

		Product product = repo.findById(id).orElseThrow(() -> new RuntimeException("Product not found : " + id));

		ProductDTO dto = new ProductDTO();

		dto.setId(product.getId());
		dto.setProductName(product.getProductName());
		dto.setPrice(product.getPrice());
		dto.setStock(product.getStock());
		dto.setDescription(product.getDescription());
		dto.setCategoryId(product.getCategory().getId());
		dto.setCategoryName(product.getCategory().getCategoryName());
		dto.setImageUrl(product.getImageUrl());
		return dto;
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

		ProductDTO response = new ProductDTO();

		response.setId(updated.getId());
		response.setProductName(updated.getProductName());
		response.setPrice(updated.getPrice());
		response.setStock(updated.getStock());
		response.setDescription(updated.getDescription());
		response.setCategoryId(updated.getCategory().getId());
		response.setCategoryName(updated.getCategory().getCategoryName());
		response.setImageUrl(updated.getImageUrl());

		return response;
	}

	@CacheEvict(value = "products", key = "#id")
	public void deleteProduct(Long id) {

		Product product = repo.findById(id).orElseThrow(() -> new RuntimeException("Product not found : " + id));

		repo.delete(product);
	}

}