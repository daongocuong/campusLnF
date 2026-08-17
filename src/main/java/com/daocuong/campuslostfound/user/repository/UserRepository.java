package com.daocuong.campuslostfound.user.repository;

import com.daocuong.campuslostfound.user.entity.AccountStatus;
import com.daocuong.campuslostfound.user.entity.Role;
import com.daocuong.campuslostfound.user.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByCampusCode(String campusCode);

    long countByRole(Role role);

    long countByRoleAndAccountStatus(Role role, AccountStatus accountStatus);

    @Query("""
            select user
            from User user
            where (:keyword is null
                   or lower(user.email) like concat('%', lower(:keyword), '%')
                   or lower(user.fullName) like concat('%', lower(:keyword), '%')
                   or lower(user.campusCode) like concat('%', lower(:keyword), '%'))
              and (:role is null or user.role = :role)
              and (:accountStatus is null or user.accountStatus = :accountStatus)
            """)
    Page<User> findByFilters(
            @Param("keyword") String keyword,
            @Param("role") Role role,
            @Param("accountStatus") AccountStatus accountStatus,
            Pageable pageable);
}
