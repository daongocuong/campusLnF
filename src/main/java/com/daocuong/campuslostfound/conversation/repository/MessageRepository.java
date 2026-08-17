package com.daocuong.campuslostfound.conversation.repository;

import com.daocuong.campuslostfound.conversation.entity.Message;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MessageRepository extends JpaRepository<Message, Long> {

    @Query(
            value = """
            select message
            from Message message
            join fetch message.senderUser
            where message.conversation.id = :conversationId
            """,
            countQuery = """
            select count(message)
            from Message message
            where message.conversation.id = :conversationId
            """
    )
    Page<Message> findByConversationId(@Param("conversationId") Long conversationId, Pageable pageable);

    Optional<Message> findFirstByConversation_IdOrderByCreatedAtDescIdDesc(Long conversationId);

    @Query("""
            select count(message)
            from Message message
            where message.conversation.id = :conversationId
              and message.senderUser.id <> :currentUserId
              and message.readAt is null
            """)
    long countUnreadMessages(
            @Param("conversationId") Long conversationId,
            @Param("currentUserId") Long currentUserId);

    @Query("""
            select count(message)
            from Message message
            where message.senderUser.id <> :currentUserId
              and message.readAt is null
              and (
                    message.conversation.userOne.id = :currentUserId
                    or message.conversation.userTwo.id = :currentUserId
              )
            """)
    long countUnreadMessagesForUser(@Param("currentUserId") Long currentUserId);

    @Query("""
            select message.conversation.id, count(message)
            from Message message
            where message.conversation.id in :conversationIds
              and message.senderUser.id <> :currentUserId
              and message.readAt is null
            group by message.conversation.id
            """)
    List<Object[]> countUnreadMessagesByConversationIds(
            @Param("conversationIds") List<Long> conversationIds,
            @Param("currentUserId") Long currentUserId);

    @Query("""
            select message
            from Message message
            join fetch message.senderUser
            where message.conversation.id in :conversationIds
              and not exists (
                    select 1
                    from Message newerMessage
                    where newerMessage.conversation.id = message.conversation.id
                      and (
                            newerMessage.createdAt > message.createdAt
                            or (
                                newerMessage.createdAt = message.createdAt
                                and newerMessage.id > message.id
                            )
                      )
              )
            """)
    List<Message> findLatestByConversationIds(@Param("conversationIds") List<Long> conversationIds);

    @Modifying
    @Query("""
            update Message message
            set message.readAt = :readAt
            where message.conversation.id = :conversationId
              and message.senderUser.id <> :currentUserId
              and message.readAt is null
            """)
    int markUnreadMessagesRead(
            @Param("conversationId") Long conversationId,
            @Param("currentUserId") Long currentUserId,
            @Param("readAt") LocalDateTime readAt);

    @Modifying
    @Query("""
            delete from Message message
            where message.conversation.id in :conversationIds
            """)
    int deleteByConversationIds(@Param("conversationIds") List<Long> conversationIds);
}
