package com.ecommerce.multivendor.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.multivendor.config.ResourceNotFoundException;
import com.ecommerce.multivendor.dto.OrderDTO;
import com.ecommerce.multivendor.dto.ProductDTO;
import com.ecommerce.multivendor.dto.VendorDTO;
import com.ecommerce.multivendor.entity.Category;
import com.ecommerce.multivendor.entity.Product;
import com.ecommerce.multivendor.entity.User;
import com.ecommerce.multivendor.entity.UserRole;
import com.ecommerce.multivendor.entity.Vendor;
import com.ecommerce.multivendor.entity.VendorStatus;
import com.ecommerce.multivendor.repository.CategoryRepository;
import com.ecommerce.multivendor.repository.OrderRepository;
import com.ecommerce.multivendor.repository.ProductRepository;
import com.ecommerce.multivendor.repository.UserRepository;
import com.ecommerce.multivendor.repository.VendorRepository;

@Service
public class VendorService {

	@Autowired
	private VendorRepository vendorRepo;

	@Autowired
	private UserRepository userRepo;

	@Autowired
	private ProductRepository productRepo;

	@Autowired
	private CategoryRepository categoryRepo;

	@Autowired
	private OrderRepository orderRepo;

	@Autowired
	private ProductService productService;

	@Autowired
	private OrderService orderService;

	@Transactional
	public VendorDTO registerVendor(VendorDTO dto) {
		if (vendorRepo.findByBusinessEmail(dto.getBusinessEmail()).isPresent()) {
			throw new IllegalArgumentException("Vendor business email is already registered.");
		}

		Vendor vendor = new Vendor();
		vendor.setBusinessName(dto.getBusinessName());
		vendor.setBusinessEmail(dto.getBusinessEmail());
		vendor.setPhone(dto.getPhone());
		vendor.setDescription(dto.getDescription());
		vendor.setAddress(dto.getAddress());
		vendor.setGstNumber(dto.getGstNumber());
		vendor.setStatus(dto.getStatus() != null ? dto.getStatus() : VendorStatus.ACTIVE);

		if (dto.getUserId() != null) {
			User user = userRepo.findById(dto.getUserId())
					.orElseThrow(() -> new ResourceNotFoundException("User not found : " + dto.getUserId()));
			if (vendorRepo.findByUserId(dto.getUserId()).isPresent()) {
				throw new IllegalArgumentException("This user is already registered as a vendor.");
			}
			user.setRole(UserRole.VENDOR);
			vendor.setUser(user);
			userRepo.save(user);
		}

		Vendor saved = vendorRepo.save(vendor);
		return toDTO(saved);
	}

	@Transactional(readOnly = true)
	public VendorDTO getVendorById(Long id) {
		Vendor vendor = vendorRepo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Vendor not found : " + id));
		return toDTO(vendor);
	}

	@Transactional(readOnly = true)
	public Page<VendorDTO> getAllVendors(int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		return vendorRepo.findAll(pageable).map(this::toDTO);
	}

	@Transactional(readOnly = true)
	public Page<VendorDTO> searchVendors(String keyword, int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		return vendorRepo
				.findByBusinessNameContainingIgnoreCaseOrBusinessEmailContainingIgnoreCase(keyword, keyword, pageable)
				.map(this::toDTO);
	}

	@Transactional
	public VendorDTO updateVendor(Long id, VendorDTO dto) {
		Vendor vendor = vendorRepo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Vendor not found : " + id));

		if (dto.getBusinessEmail() != null) {
			vendorRepo.findByBusinessEmail(dto.getBusinessEmail()).ifPresent(existing -> {
				if (!existing.getId().equals(id)) {
					throw new IllegalArgumentException("Vendor business email is already registered.");
				}
			});
			vendor.setBusinessEmail(dto.getBusinessEmail());
		}
		if (dto.getBusinessName() != null) {
			vendor.setBusinessName(dto.getBusinessName());
		}
		vendor.setPhone(dto.getPhone());
		vendor.setDescription(dto.getDescription());
		vendor.setAddress(dto.getAddress());
		vendor.setGstNumber(dto.getGstNumber());

		Vendor updated = vendorRepo.save(vendor);
		return toDTO(updated);
	}

	@Transactional
	public VendorDTO updateVendorStatus(Long id, VendorStatus status) {
		Vendor vendor = vendorRepo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Vendor not found : " + id));
		vendor.setStatus(status);
		return toDTO(vendorRepo.save(vendor));
	}

	@Transactional
	public ProductDTO addVendorProduct(Long vendorId, ProductDTO dto) {
		Vendor vendor = vendorRepo.findById(vendorId)
				.orElseThrow(() -> new ResourceNotFoundException("Vendor not found : " + vendorId));
		if (vendor.getStatus() == VendorStatus.SUSPENDED) {
			throw new IllegalStateException("Suspended vendor cannot add products.");
		}
		Category category = categoryRepo.findById(dto.getCategoryId())
				.orElseThrow(() -> new ResourceNotFoundException("Category not found : " + dto.getCategoryId()));

		Product product = new Product();
		product.setProductName(dto.getProductName());
		product.setPrice(dto.getPrice());
		product.setStock(dto.getStock() != null ? dto.getStock() : 0);
		product.setDescription(dto.getDescription());
		product.setImageUrl(dto.getImageUrl());
		product.setCategory(category);
		vendor.addProduct(product);

		Product saved = productRepo.save(product);
		return productService.toDTO(saved);
	}

	@Transactional(readOnly = true)
	public Page<ProductDTO> getVendorProducts(Long vendorId, int page, int size) {
		if (!vendorRepo.existsById(vendorId)) {
			throw new ResourceNotFoundException("Vendor not found : " + vendorId);
		}
		Pageable pageable = PageRequest.of(page, size);
		return productRepo.findByVendorIdWithRelations(vendorId, pageable).map(productService::toDTO);
	}

	@Transactional
	@CacheEvict(value = "products", key = "#productId")
	public ProductDTO updateVendorProductInventory(Long vendorId, Long productId, Integer stock, Double price) {
		Product product = productRepo.findById(productId)
				.orElseThrow(() -> new ResourceNotFoundException("Product not found : " + productId));
		if (product.getVendor() == null || !product.getVendor().getId().equals(vendorId)) {
			throw new IllegalArgumentException("Product does not belong to vendor : " + vendorId);
		}
		if (stock != null) {
			if (stock < 0) {
				throw new IllegalArgumentException("Stock cannot be negative.");
			}
			product.setStock(stock);
		}
		if (price != null) {
			if (price <= 0) {
				throw new IllegalArgumentException("Price must be greater than zero.");
			}
			product.setPrice(price);
		}
		return productService.toDTO(productRepo.save(product));
	}

	@Transactional(readOnly = true)
	public List<OrderDTO> getVendorOrders(Long vendorId) {
		if (!vendorRepo.existsById(vendorId)) {
			throw new ResourceNotFoundException("Vendor not found : " + vendorId);
		}
		return orderRepo.findOrdersByVendorId(vendorId).stream()
				.map(orderService::toDTO)
				.toList();
	}

	@Transactional
	public void deleteVendor(Long id) {
		Vendor vendor = vendorRepo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Vendor not found : " + id));
		vendorRepo.delete(vendor);
	}

	public VendorDTO toDTO(Vendor vendor) {
		VendorDTO dto = new VendorDTO();
		dto.setId(vendor.getId());
		dto.setBusinessName(vendor.getBusinessName());
		dto.setBusinessEmail(vendor.getBusinessEmail());
		dto.setPhone(vendor.getPhone());
		dto.setDescription(vendor.getDescription());
		dto.setAddress(vendor.getAddress());
		dto.setGstNumber(vendor.getGstNumber());
		dto.setStatus(vendor.getStatus());
		dto.setCreatedAt(vendor.getCreatedAt());
		if (vendor.getUser() != null) {
			dto.setUserId(vendor.getUser().getId());
		}
		return dto;
	}
}
