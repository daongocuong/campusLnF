package com.daocuong.campuslostfound.conversation.service;

import com.daocuong.campuslostfound.common.exception.BusinessException;
import com.daocuong.campuslostfound.common.exception.ConflictException;
import com.daocuong.campuslostfound.common.exception.ForbiddenException;
import com.daocuong.campuslostfound.common.exception.ResourceNotFoundException;
import com.daocuong.campuslostfound.conversation.dto.ConversationItemResponse;
import com.daocuong.campuslostfound.conversation.dto.ConversationLastMessageResponse;
import com.daocuong.campuslostfound.conversation.dto.ConversationResponse;
import com.daocuong.campuslostfound.conversation.dto.ConversationUserResponse;
import com.daocuong.campuslostfound.conversation.dto.MessageResponse;
import com.daocuong.campuslostfound.conversation.dto.StartConversationResult;
import com.daocuong.campuslostfound.conversation.dto.UnreadConversationCountResponse;
import com.daocuong.campuslostfound.conversation.entity.Conversation;
import com.daocuong.campuslostfound.conversation.entity.ConversationStatus;
import com.daocuong.campuslostfound.conversation.entity.Message;
import com.daocuong.campuslostfound.conversation.repository.ConversationRepository;
import com.daocuong.campuslostfound.conversation.repository.MessageRepository;
import com.daocuong.campuslostfound.item.entity.ItemPost;
import com.daocuong.campuslostfound.item.entity.ItemStatus;
import com.daocuong.campuslostfound.item.entity.ModerationStatus;
import com.daocuong.campuslostfound.item.repository.ItemImageRepository;
import com.daocuong.campuslostfound.item.repository.ItemPostRepository;
import com.daocuong.campuslostfound.notification.entity.NotificationType;
import com.daocuong.campuslostfound.notification.service.NotificationService;
import com.daocuong.campuslostfound.user.entity.User;
import com.daocuong.campuslostfound.user.repository.UserRepository;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ConversationService {

    private static final int MAX_PAGE_SIZE = 100;
    private static final int MAX_MESSAGE_PAGE_SIZE = 100;
    private static final int MAX_MESSAGE_CONTENT_LENGTH = 2000;

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final ItemPostRepository itemPostRepository;
    private final ItemImageRepository itemImageRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public ConversationService(
            ConversationRepository conversationRepository,
            MessageRepository messageRepository,
            ItemPostRepository itemPostRepository,
            ItemImageRepository itemImageRepository,
            UserRepository userRepository,
            NotificationService notificationService) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.itemPostRepository = itemPostRepository;
        this.itemImageRepository = itemImageRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public StartConversationResult startConversation(Long itemId, Long currentUserId) {
        ItemPost item = itemPostRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        assertItemCanStartConversation(item);

        User currentUser = getUser(currentUserId);
        User owner = item.getCreatedBy();
        if (Objects.equals(owner.getId(), currentUserId)) {
            throw new ConflictException("Cannot start a conversation with your own item");
        }

        User userOne = lowerIdUser(currentUser, owner);
        User userTwo = higherIdUser(currentUser, owner);

        return conversationRepository.findByItemPost_IdAndUserOne_IdAndUserTwo_Id(
                        item.getId(),
                        userOne.getId(),
                        userTwo.getId())
                .map(conversation -> new StartConversationResult(toConversationResponse(conversation, currentUserId), false))
                .orElseGet(() -> {
                    Conversation conversation = new Conversation();
                    conversation.setItemPost(item);
                    conversation.setUserOne(userOne);
                    conversation.setUserTwo(userTwo);
                    conversation.setStatus(ConversationStatus.ACTIVE);
                    Conversation savedConversation = conversationRepository.save(conversation);
                    return new StartConversationResult(toConversationResponse(savedConversation, currentUserId), true);
                });
    }

    @Transactional(readOnly = true)
    public Page<ConversationResponse> getConversations(Long currentUserId, int page, int size) {
        validatePageRequest(page, size, MAX_PAGE_SIZE);
        Page<Conversation> conversations = conversationRepository.findByParticipantUserId(
                currentUserId,
                PageRequest.of(
                        page,
                        size,
                        Sort.by(
                                Sort.Order.desc("lastMessageAt").nullsLast(),
                                Sort.Order.desc("updatedAt"),
                                Sort.Order.desc("id"))));
        List<Conversation> content = conversations.getContent();
        if (content.isEmpty()) {
            return conversations.map(conversation -> toConversationResponse(conversation, currentUserId));
        }

        List<Long> conversationIds = content.stream()
                .map(Conversation::getId)
                .toList();
        List<Long> itemIds = content.stream()
                .map(conversation -> conversation.getItemPost().getId())
                .distinct()
                .toList();

        Map<Long, Message> lastMessagesByConversationId = messageRepository.findLatestByConversationIds(conversationIds)
                .stream()
                .collect(Collectors.toMap(message -> message.getConversation().getId(), Function.identity()));
        Map<Long, Long> unreadCountByConversationId = toLongMap(
                messageRepository.countUnreadMessagesByConversationIds(conversationIds, currentUserId));
        Map<Long, String> thumbnailByItemId = toStringMap(itemImageRepository.findPrimaryImageUrlsByItemPostIds(itemIds));

        List<ConversationResponse> responses = content.stream()
                .map(conversation -> toConversationResponse(
                        conversation,
                        currentUserId,
                        thumbnailByItemId.get(conversation.getItemPost().getId()),
                        lastMessagesByConversationId.get(conversation.getId()),
                        unreadCountByConversationId.getOrDefault(conversation.getId(), 0L)))
                .toList();
        return new PageImpl<>(responses, conversations.getPageable(), conversations.getTotalElements());
    }

    @Transactional(readOnly = true)
    public UnreadConversationCountResponse getUnreadCount(Long currentUserId) {
        return new UnreadConversationCountResponse(messageRepository.countUnreadMessagesForUser(currentUserId));
    }

    @Transactional(readOnly = true)
    public Page<MessageResponse> getMessages(Long conversationId, Long currentUserId, int page, int size) {
        validatePageRequest(page, size, MAX_MESSAGE_PAGE_SIZE);
        Conversation conversation = getConversationOrThrow(conversationId);
        assertParticipant(conversation, currentUserId);

        Page<Message> messages = messageRepository.findByConversationId(
                conversationId,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "id")));
        List<Message> chronologicalMessages = new ArrayList<>(messages.getContent());
        Collections.reverse(chronologicalMessages);
        List<MessageResponse> responses = chronologicalMessages.stream()
                .map(message -> toMessageResponse(message, currentUserId))
                .toList();
        return new PageImpl<>(responses, messages.getPageable(), messages.getTotalElements());
    }

    @Transactional
    public MessageResponse sendMessage(Long conversationId, Long currentUserId, String content) {
        Conversation conversation = getConversationOrThrow(conversationId);
        assertParticipant(conversation, currentUserId);
        if (conversation.getStatus() != ConversationStatus.ACTIVE) {
            throw new ConflictException("Conversation is not active");
        }
        if (conversation.getItemPost().getItemStatus() != ItemStatus.ACTIVE) {
            throw new ConflictException("Item is no longer active for messaging");
        }
        if (conversation.getItemPost().getModerationStatus() != ModerationStatus.VISIBLE) {
            throw new ConflictException("Item is not available for messaging");
        }

        User sender = getUser(currentUserId);
        String trimmedContent = trimAndValidateContent(content);
        Message message = new Message();
        message.setConversation(conversation);
        message.setSenderUser(sender);
        message.setContent(trimmedContent);
        Message savedMessage = messageRepository.saveAndFlush(message);

        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        conversation.setLastMessageAt(savedMessage.getCreatedAt() == null ? now : savedMessage.getCreatedAt());
        notifyOtherParticipant(conversation, sender, trimmedContent);

        return toMessageResponse(savedMessage, currentUserId);
    }

    @Transactional
    public void markRead(Long conversationId, Long currentUserId) {
        Conversation conversation = getConversationOrThrow(conversationId);
        assertParticipant(conversation, currentUserId);
        messageRepository.markUnreadMessagesRead(
                conversationId,
                currentUserId,
                LocalDateTime.now(ZoneOffset.UTC));
    }

    private Conversation getConversationOrThrow(Long conversationId) {
        return conversationRepository.findWithItemPostAndUsersById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
    }

    private void assertParticipant(Conversation conversation, Long currentUserId) {
        if (Objects.equals(conversation.getUserOne().getId(), currentUserId)
                || Objects.equals(conversation.getUserTwo().getId(), currentUserId)) {
            return;
        }
        throw new ForbiddenException("You are not a participant in this conversation");
    }

    private void assertItemCanStartConversation(ItemPost item) {
        if (item.getItemStatus() != ItemStatus.ACTIVE
                || item.getModerationStatus() != ModerationStatus.VISIBLE) {
            throw new ConflictException("Item is not available for conversation");
        }
    }

    private User lowerIdUser(User firstUser, User secondUser) {
        return firstUser.getId() < secondUser.getId() ? firstUser : secondUser;
    }

    private User higherIdUser(User firstUser, User secondUser) {
        return firstUser.getId() < secondUser.getId() ? secondUser : firstUser;
    }

    private void notifyOtherParticipant(Conversation conversation, User sender, String content) {
        User recipient = Objects.equals(conversation.getUserOne().getId(), sender.getId())
                ? conversation.getUserTwo()
                : conversation.getUserOne();
        notificationService.createNotification(
                recipient,
                NotificationType.NEW_MESSAGE,
                "New message",
                sender.getFullName() + " sent you a new message.",
                "CONVERSATION",
                conversation.getId());
    }

    private ConversationResponse toConversationResponse(Conversation conversation, Long currentUserId) {
        Message lastMessage = messageRepository.findFirstByConversation_IdOrderByCreatedAtDescIdDesc(conversation.getId())
                .orElse(null);
        long unreadCount = messageRepository.countUnreadMessages(conversation.getId(), currentUserId);
        String thumbnailUrl = itemImageRepository.findPrimaryImageUrlsByItemPostId(conversation.getItemPost().getId())
                .stream()
                .findFirst()
                .orElse(null);
        return toConversationResponse(conversation, currentUserId, thumbnailUrl, lastMessage, unreadCount);
    }

    private ConversationResponse toConversationResponse(
            Conversation conversation,
            Long currentUserId,
            String thumbnailUrl,
            Message lastMessage,
            long unreadCount) {
        User otherUser = Objects.equals(conversation.getUserOne().getId(), currentUserId)
                ? conversation.getUserTwo()
                : conversation.getUserOne();
        ConversationUserResponse otherUserResponse = toUserResponse(otherUser);
        return new ConversationResponse(
                conversation.getId(),
                conversation.getStatus(),
                toItemResponse(conversation.getItemPost(), thumbnailUrl),
                otherUserResponse,
                otherUserResponse,
                toLastMessageResponse(lastMessage),
                conversation.getLastMessageAt(),
                unreadCount,
                conversation.getCreatedAt(),
                conversation.getUpdatedAt());
    }

    private ConversationItemResponse toItemResponse(ItemPost item, String thumbnailUrl) {
        return new ConversationItemResponse(
                item.getId(),
                item.getTitle(),
                item.getPostType(),
                item.getItemStatus(),
                item.getModerationStatus(),
                thumbnailUrl);
    }

    private ConversationLastMessageResponse toLastMessageResponse(Message message) {
        if (message == null) {
            return null;
        }
        return new ConversationLastMessageResponse(
                message.getContent(),
                message.getSenderUser().getId());
    }

    private MessageResponse toMessageResponse(Message message, Long currentUserId) {
        User sender = message.getSenderUser();
        return new MessageResponse(
                message.getId(),
                message.getConversation().getId(),
                sender.getId(),
                sender.getFullName(),
                toUserResponse(sender),
                message.getContent(),
                message.getCreatedAt(),
                message.getReadAt(),
                Objects.equals(sender.getId(), currentUserId));
    }

    private ConversationUserResponse toUserResponse(User user) {
        if (user == null) {
            return null;
        }
        return new ConversationUserResponse(user.getId(), user.getFullName());
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private String trimAndValidateContent(String value) {
        if (value == null || value.trim().isEmpty()) {
            throw new BusinessException("Content is required");
        }
        String trimmed = value.trim();
        if (trimmed.length() > MAX_MESSAGE_CONTENT_LENGTH) {
            throw new BusinessException("Content must not exceed 2000 characters");
        }
        return trimmed;
    }

    private void validatePageRequest(int page, int size, int maxPageSize) {
        if (page < 0) {
            throw new BusinessException("Page must be greater than or equal to 0");
        }
        if (size < 1 || size > maxPageSize) {
            throw new BusinessException("Size must be between 1 and " + maxPageSize);
        }
    }

    private Map<Long, Long> toLongMap(List<Object[]> rows) {
        return rows.stream()
                .collect(Collectors.toMap(
                        row -> ((Number) row[0]).longValue(),
                        row -> ((Number) row[1]).longValue()));
    }

    private Map<Long, String> toStringMap(List<Object[]> rows) {
        return rows.stream()
                .collect(Collectors.toMap(
                        row -> ((Number) row[0]).longValue(),
                        row -> (String) row[1],
                        (first, ignored) -> first));
    }
}
