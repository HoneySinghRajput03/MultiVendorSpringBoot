package com.ecommerce.multivendor.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.ecommerce.multivendor.entity.Category;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

	Page<Category> findByCategoryNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(
			String categoryName,
			String description,
			Pageable pageable);

}