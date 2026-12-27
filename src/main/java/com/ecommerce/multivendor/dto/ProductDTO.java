package com.ecommerce.multivendor.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

@Data
public class ProductDTO {

	private Long id;

	@NotBlank(message = "Product name is required")
	private String productName;

	@NotNull(message = "Price is required")
	@Positive(message = "Price must be greater than zero")
	private Double price;

	@PositiveOrZero(message = "Stock cannot be negative")
	private Integer stock;

	private String description;

	@NotNull(message = "Category ID is required")
	private Long categoryId;

	private String imageUrl;

	private String categoryName;

	private Long vendorId;

	private String vendorName;

	private Boolean deleted;

}
