package com.ecommerce.multivendor.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class OrderItemDTO {

	private Long id;

	@NotNull(message = "Quantity is required")
	@Positive(message = "Quantity must be greater than zero")
	private Integer quantity;

	@NotNull(message = "Price is required")
	@Positive(message = "Price must be greater than zero")
	private Double price;

	private Long orderId;

	@NotNull(message = "Product ID is required")
	private Long productId;

	private String productName;

	private Long vendorId;

	private String vendorName;

}
