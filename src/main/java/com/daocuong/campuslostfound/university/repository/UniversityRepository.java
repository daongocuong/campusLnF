package com.daocuong.campuslostfound.university.repository;

import com.daocuong.campuslostfound.university.entity.University;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UniversityRepository extends JpaRepository<University, Long> {

    Optional<University> findBySlug(String slug);

    List<University> findByActiveTrueOrderByNameAsc();

    List<University> findAllByOrderByActiveDescNameAsc();

    boolean existsByName(String name);

    boolean existsBySlug(String slug);

    boolean existsByNameAndIdNot(String name, Long id);

    boolean existsBySlugAndIdNot(String slug, Long id);
}
