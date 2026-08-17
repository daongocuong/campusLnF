package com.daocuong.campuslostfound.location.repository;

import com.daocuong.campuslostfound.location.entity.Location;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LocationRepository extends JpaRepository<Location, Long> {

    List<Location> findByParent(Location parent);

    List<Location> findByParent_Id(Long parentId);

    List<Location> findByParentIsNull();

    List<Location> findByParentIsNullAndActiveTrueOrderByNameAsc();

    List<Location> findByParent_IdAndActiveTrueOrderByNameAsc(Long parentId);
}
