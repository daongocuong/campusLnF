package com.daocuong.campuslostfound.item.service;

import com.daocuong.campuslostfound.common.exception.BusinessException;
import com.daocuong.campuslostfound.common.exception.PayloadTooLargeException;
import com.daocuong.campuslostfound.item.dto.ItemImageResponse;
import com.daocuong.campuslostfound.item.entity.ItemImage;
import com.daocuong.campuslostfound.item.entity.ItemPost;
import com.daocuong.campuslostfound.item.repository.ItemImageRepository;
import com.daocuong.campuslostfound.storage.service.FileStorageService;
import com.daocuong.campuslostfound.storage.service.StoredFile;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.util.unit.DataSize;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ItemImageService {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp");

    private final ItemService itemService;
    private final ItemImageRepository itemImageRepository;
    private final FileStorageService fileStorageService;
    private final DataSize maxFileSize;

    public ItemImageService(
            ItemService itemService,
            ItemImageRepository itemImageRepository,
            FileStorageService fileStorageService,
            @Value("${app.storage.max-file-size:5MB}") String maxFileSize) {
        this.itemService = itemService;
        this.itemImageRepository = itemImageRepository;
        this.fileStorageService = fileStorageService;
        this.maxFileSize = DataSize.parse(maxFileSize);
    }

    @Transactional
    public ItemImageResponse uploadImage(Long itemId, MultipartFile file, Long currentUserId) {
        validateFile(file);

        ItemPost item = itemService.getItemOrThrow(itemId);
        itemService.assertOwner(item, currentUserId);
        itemService.assertEditable(item);

        long existingImages = itemImageRepository.countByItemPost_Id(itemId);
        StoredFile storedFile = fileStorageService.store(file);
        try {
            ItemImage image = new ItemImage();
            image.setItemPost(item);
            image.setFileUrl(storedFile.fileUrl());
            image.setFileKey(storedFile.fileKey());
            image.setOriginalName(safeOriginalName(file.getOriginalFilename()));
            image.setContentType(file.getContentType());
            image.setFileSize(file.getSize());
            image.setSortOrder(Math.toIntExact(existingImages));
            image.setPrimaryImage(existingImages == 0);

            return toResponse(itemImageRepository.save(image));
        } catch (RuntimeException exception) {
            fileStorageService.delete(storedFile.fileKey());
            throw exception;
        }
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("File must not be empty");
        }
        if (file.getSize() > maxFileSize.toBytes()) {
            throw new PayloadTooLargeException("File exceeds maximum allowed size");
        }
        String contentType = file.getContentType();
        if (!ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new BusinessException("Only JPG, PNG, and WEBP images are allowed");
        }
    }

    private ItemImageResponse toResponse(ItemImage image) {
        return new ItemImageResponse(
                image.getId(),
                image.getFileUrl(),
                image.getContentType(),
                image.getFileSize(),
                image.getOriginalName(),
                image.getSortOrder(),
                image.getPrimaryImage(),
                image.getCreatedAt());
    }

    private String safeOriginalName(String originalFilename) {
        if (!StringUtils.hasText(originalFilename)) {
            return null;
        }
        String normalized = StringUtils.cleanPath(originalFilename.replace("\\", "/"));
        String filename = normalized.substring(normalized.lastIndexOf('/') + 1).trim();
        if (filename.isEmpty() || filename.contains("..")) {
            return null;
        }
        return filename.length() > 255 ? filename.substring(0, 255) : filename;
    }
}
