package com.ecommerce.multivendor.dto;

import java.util.ArrayList;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BulkProductResultDTO {

	private int totalRequested;

	private int successCount;

	private int failedCount;

	private int batchSize;

	private long durationMs;

	private List<String> errors = new ArrayList<>();

}
