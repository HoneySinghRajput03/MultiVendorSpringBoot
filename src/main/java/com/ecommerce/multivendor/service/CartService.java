package com.ecommerce.multivendor.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.ecommerce.multivendor.dto.CartDTO;
import com.ecommerce.multivendor.entity.Cart;
import com.ecommerce.multivendor.entity.Product;
import com.ecommerce.multivendor.repository.CartRepository;
import com.ecommerce.multivendor.repository.ProductRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;

@Service
public class CartService {

	@Autowired
	private CartRepository repo;

	@Autowired
	private ProductRepository productRepo;

	public CartDTO addCart(CartDTO dto) {

		List<Product> products = (dto.getProductIds() != null && !dto.getProductIds().isEmpty())
				? productRepo.findAllById(dto.getProductIds())
				: List.of();

		Cart cart = new Cart();
		cart.setQuantity(dto.getQuantity() != null ? dto.getQuantity() : 1);
		cart.setProducts(products);

		Cart saved = repo.save(cart);

		CartDTO response = new CartDTO();
		response.setId(saved.getId());
		response.setQuantity(saved.getQuantity());
		response.setProductIds(saved.getProducts().stream().map(Product::getId).toList());

		return response;
	}

	public Page<CartDTO> getAllCarts(int page, int size) {

		Pageable pageable = PageRequest.of(page, size);

		return repo.findAll(pageable).map(cart -> {

			CartDTO dto = new CartDTO();

			dto.setId(cart.getId());
			dto.setQuantity(cart.getQuantity());
			dto.setProductIds(cart.getProducts().stream().map(Product::getId).toList());

			return dto;
		});
	}

	@Cacheable(value = "carts", key = "#id")
	public CartDTO getOneCart(Long id) {

		Cart cart = repo.findById(id).orElseThrow(() -> new RuntimeException("Cart not found : " + id));

		CartDTO dto = new CartDTO();

		dto.setId(cart.getId());
		dto.setQuantity(cart.getQuantity());
		dto.setProductIds(cart.getProducts().stream().map(Product::getId).toList());

		return dto;
	}

	@CachePut(value = "carts", key = "#id")
	public CartDTO updateCart(Long id, CartDTO dto) {

		Cart cart = repo.findById(id).orElseThrow(() -> new RuntimeException("Cart not found : " + id));

		List<Product> products = (dto.getProductIds() != null && !dto.getProductIds().isEmpty())
				? productRepo.findAllById(dto.getProductIds())
				: cart.getProducts();

		if (dto.getQuantity() != null) {
			cart.setQuantity(dto.getQuantity());
		}
		cart.setProducts(products);

		Cart updated = repo.save(cart);

		CartDTO response = new CartDTO();

		response.setId(updated.getId());
		response.setQuantity(updated.getQuantity());
		response.setProductIds(updated.getProducts().stream().map(Product::getId).toList());

		return response;
	}

	@CacheEvict(value = "carts", key = "#id")
	public void deleteCart(Long id) {

		Cart cart = repo.findById(id).orElseThrow(() -> new RuntimeException("Cart not found : " + id));

		if (cart.getProducts() != null) {
			cart.getProducts().clear();
			repo.save(cart);
		}

		repo.delete(cart);
	}
}