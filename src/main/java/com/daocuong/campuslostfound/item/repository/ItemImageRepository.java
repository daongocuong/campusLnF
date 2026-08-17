package com.daocuong.campuslostfound.item.repository;

import com.daocuong.campuslostfound.item.entity.ItemImage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ItemImageRepository extends JpaRepository<ItemImage, Long> {

    List<ItemImage> findByItemPost_IdOrderBySortOrderAscIdAsc(Long itemPostId);

    List<ItemImage> findByItemPost_Id(Long itemPostId);

    long countByItemPost_Id(Long itemPostId);

    @Query("""
            select image.itemPost.id, image.fileUrl
            from ItemImage image
            where image.itemPost.id in :itemPostIds
              and image.primaryImage = true
            """)
    List<Object[]> findPrimaryImageUrlsByItemPostIds(@Param("itemPostIds") List<Long> itemPostIds);

    @Query("""
            select image.fileUrl
            from ItemImage image
            where image.itemPost.id = :itemPostId
              and image.primaryImage = true
            order by image.sortOrder asc, image.id asc
            """)
    List<String> findPrimaryImageUrlsByItemPostId(@Param("itemPostId") Long itemPostId);

    @Modifying
    @Query("""
            delete from ItemImage image
            where image.itemPost.id = :itemPostId
            """)
    int deleteByItemPostId(@Param("itemPostId") Long itemPostId);
}
