package com.daocuong.campuslostfound.item.repository;

import com.daocuong.campuslostfound.item.entity.ItemPost;
import com.daocuong.campuslostfound.item.entity.ItemStatus;
import com.daocuong.campuslostfound.item.entity.ModerationStatus;
import com.daocuong.campuslostfound.item.entity.PostType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;
import org.springframework.lang.Nullable;

public interface ItemPostRepository extends JpaRepository<ItemPost, Long>, JpaSpecificationExecutor<ItemPost> {

    @Override
    @EntityGraph(attributePaths = {"category", "university", "createdBy"})
    Page<ItemPost> findAll(@Nullable Specification<ItemPost> specification, Pageable pageable);

    @EntityGraph(attributePaths = {"category", "university", "createdBy"})
    @Query("""
            select item
            from ItemPost item
            where item.createdBy.id = :userId
              and (:postType is null or item.postType = :postType)
              and (:status is null or item.itemStatus = :status)
            """)
    Page<ItemPost> findOwnedItems(
            @Param("userId") Long userId,
            @Param("postType") PostType postType,
            @Param("status") ItemStatus status,
            Pageable pageable);

    long countByItemStatus(ItemStatus itemStatus);

    long countByModerationStatus(ModerationStatus moderationStatus);
}
