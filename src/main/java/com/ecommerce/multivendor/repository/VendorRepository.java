package com.ecommerce.multivendor.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.ecommerce.multivendor.entity.Vendor;
import com.ecommerce.multivendor.entity.VendorStatus;

@Repository
public interface VendorRepository extends JpaRepository<Vendor, Long> {

	Optional<Vendor> findByBusinessEmail(String businessEmail);

	Optional<Vendor> findByUserId(Long userId);

	List<Vendor> findByStatus(VendorStatus status);

	Page<Vendor> findByBusinessNameContainingIgnoreCaseOrBusinessEmailContainingIgnoreCase(
			String businessName,
			String businessEmail,
			Pageable pageable);

}
