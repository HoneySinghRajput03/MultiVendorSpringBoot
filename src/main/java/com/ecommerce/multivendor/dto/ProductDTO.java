package com.ecommerce.multivendor.dto;

import lombok.Data;

@Data
public class ProductDTO {

	private Long id;

	private String productName;

	private Double price;

	private Integer stock;

	private String description;

	private Long categoryId;
	private String imageUrl;
	private String categoryName;

}