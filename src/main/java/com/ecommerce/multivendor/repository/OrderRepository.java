package com.ecommerce.multivendor.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ecommerce.multivendor.entity.Order;

public interface OrderRepository extends JpaRepository<Order, Long> {

}