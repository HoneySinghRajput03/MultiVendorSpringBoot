package com.ecommerce.multivendor.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class WishlistDTO {

	private Long id;

	private Long userId;

	private Long productId;

	private ProductDTO product;

	private LocalDateTime createdAt;
}
