package com.ecommerce.multivendor.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.multivendor.config.ResourceNotFoundException;
import com.ecommerce.multivendor.dto.CartDTO;
import com.ecommerce.multivendor.entity.Cart;
import com.ecommerce.multivendor.entity.Product;
import com.ecommerce.multivendor.repository.CartRepository;
import com.ecommerce.multivendor.repository.ProductRepository;

@Service
public class CartService {

	@Autowired
	private CartRepository repo;

	@Autowired
	private ProductRepository productRepo;

	@Transactional
	public CartDTO addCart(CartDTO dto) {
		List<Product> products = resolveActiveProducts(dto.getProductIds());

		Cart cart = new Cart();
		cart.setQuantity(dto.getQuantity() != null ? dto.getQuantity() : 1);
		cart.setProducts(new ArrayList<>(products));

		Cart saved = repo.save(cart);
		return toDTO(saved);
	}

	@Transactional(readOnly = true)
	public Page<CartDTO> getAllCarts(int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		return repo.findAll(pageable).map(this::toDTO);
	}

	@Transactional(readOnly = true)
	@Cacheable(value = "carts", key = "#id")
	public CartDTO getOneCart(Long id) {
		Cart cart = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Cart not found : " + id));
		return toDTO(cart);
	}

	@Transactional
	@CachePut(value = "carts", key = "#id")
	public CartDTO updateCart(Long id, CartDTO dto) {
		Cart cart = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Cart not found : " + id));

		if (dto.getProductIds() != null && !dto.getProductIds().isEmpty()) {
			List<Product> products = resolveActiveProducts(dto.getProductIds());
			cart.setProducts(new ArrayList<>(products));
		}

		if (dto.getQuantity() != null) {
			cart.setQuantity(dto.getQuantity());
		}

		Cart updated = repo.save(cart);
		return toDTO(updated);
	}

	@Transactional
	@CacheEvict(value = "carts", key = "#id")
	public void deleteCart(Long id) {
		Cart cart = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Cart not found : " + id));

		if (cart.getProducts() != null) {
			cart.getProducts().clear();
			repo.save(cart);
		}

		repo.delete(cart);
	}

	private List<Product> resolveActiveProducts(List<Long> productIds) {
		if (productIds == null || productIds.isEmpty()) {
			return List.of();
		}
		List<Product> activeProducts = productRepo.findAllById(productIds);
		if (activeProducts.size() != productIds.stream().distinct().count()) {
			throw new IllegalArgumentException("One or more requested products do not exist or have been deleted.");
		}
		return activeProducts;
	}

	private CartDTO toDTO(Cart cart) {
		CartDTO response = new CartDTO();
		response.setId(cart.getId());
		response.setQuantity(cart.getQuantity());
		response.setProductIds(cart.getProducts().stream().map(Product::getId).toList());
		return response;
	}
}
