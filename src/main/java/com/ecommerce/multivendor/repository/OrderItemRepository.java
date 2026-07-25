package com.ecommerce.multivendor.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ecommerce.multivendor.entity.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long>{

}