package com.ecommerce.multivendor.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.multivendor.config.ResourceNotFoundException;
import com.ecommerce.multivendor.dto.WishlistDTO;
import com.ecommerce.multivendor.entity.Product;
import com.ecommerce.multivendor.entity.User;
import com.ecommerce.multivendor.entity.Wishlist;
import com.ecommerce.multivendor.repository.ProductRepository;
import com.ecommerce.multivendor.repository.UserRepository;
import com.ecommerce.multivendor.repository.WishlistRepository;

@Service
public class WishlistService {

	@Autowired
	private WishlistRepository wishlistRepo;

	@Autowired
	private UserRepository userRepo;

	@Autowired
	private ProductRepository productRepo;

	@Autowired
	private ProductService productService;

	@Transactional(readOnly = true)
	public List<WishlistDTO> getWishlistForUser(String email) {
		User user = userRepo.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));
		return wishlistRepo.findByUserIdWithProduct(user.getId()).stream()
				.map(this::toDTO)
				.toList();
	}

	@Transactional
	public WishlistDTO addToWishlist(String email, Long productId) {
		User user = userRepo.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));
		Product product = productRepo.findById(productId)
				.orElseThrow(() -> new IllegalArgumentException("Product does not exist or has been deleted."));

		Wishlist existing = wishlistRepo.findByUserIdAndProductId(user.getId(), productId).orElse(null);
		if (existing != null) {
			return toDTO(existing);
		}

		Wishlist item = new Wishlist();
		item.setUser(user);
		item.setProduct(product);
		return toDTO(wishlistRepo.save(item));
	}

	@Transactional
	public void removeFromWishlist(String email, Long productId) {
		User user = userRepo.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));
		wishlistRepo.deleteByUserIdAndProductId(user.getId(), productId);
	}

	private WishlistDTO toDTO(Wishlist w) {
		WishlistDTO dto = new WishlistDTO();
		dto.setId(w.getId());
		dto.setUserId(w.getUser().getId());
		dto.setProductId(w.getProduct().getId());
		dto.setProduct(productService.toDTO(w.getProduct()));
		dto.setCreatedAt(w.getCreatedAt());
		return dto;
	}
}
