package com.daocuong.campuslostfound.conversation.repository;

import com.daocuong.campuslostfound.conversation.entity.Conversation;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    @Query(
            value = """
            select distinct conversation
            from Conversation conversation
            join fetch conversation.itemPost item
            join fetch conversation.userOne
            join fetch conversation.userTwo
            where conversation.userOne.id = :userId
               or conversation.userTwo.id = :userId
            """,
            countQuery = """
            select count(conversation)
            from Conversation conversation
            where conversation.userOne.id = :userId
               or conversation.userTwo.id = :userId
            """
    )
    Page<Conversation> findByParticipantUserId(@Param("userId") Long userId, Pageable pageable);

    @EntityGraph(attributePaths = {"itemPost", "userOne", "userTwo"})
    Optional<Conversation> findWithItemPostAndUsersById(Long id);

    Optional<Conversation> findByItemPost_IdAndUserOne_IdAndUserTwo_Id(
            @Param("itemPostId") Long itemPostId,
            @Param("userOneId") Long userOneId,
            @Param("userTwoId") Long userTwoId);

    @Query("""
            select conversation.id
            from Conversation conversation
            where conversation.itemPost.id = :itemPostId
            """)
    List<Long> findIdsByItemPostId(@Param("itemPostId") Long itemPostId);

    @Modifying
    @Query("""
            delete from Conversation conversation
            where conversation.itemPost.id = :itemPostId
            """)
    int deleteByItemPostId(@Param("itemPostId") Long itemPostId);
}
