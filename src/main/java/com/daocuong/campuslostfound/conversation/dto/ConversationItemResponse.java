package com.daocuong.campuslostfound.conversation.dto;

import com.daocuong.campuslostfound.item.entity.ItemStatus;
import com.daocuong.campuslostfound.item.entity.ModerationStatus;
import com.daocuong.campuslostfound.item.entity.PostType;

public record ConversationItemResponse(
        Long id,
        String title,
        PostType postType,
        ItemStatus status,
        ModerationStatus moderationStatus,
        String thumbnailUrl
) {
}
