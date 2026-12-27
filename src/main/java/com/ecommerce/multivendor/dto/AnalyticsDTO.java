package com.ecommerce.multivendor.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsDTO {

	private long totalUsers;
	private long totalVendors;
	private long activeProducts;
	private long inactiveProducts;
	private long lowStockProducts;
	private long totalCategories;
	private long totalOrders;
	private double totalRevenue;
}
