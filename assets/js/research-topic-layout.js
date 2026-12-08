"use strict";

document.addEventListener("DOMContentLoaded", function () {

    document.querySelectorAll("main details").forEach(function (topic) {

        const summary = topic.querySelector(":scope > summary");

        if (!summary) return;

        // Skip topics already arranged correctly
        if (topic.querySelector(".research-topic-split")) return;

        const images = Array.from(topic.querySelectorAll("img"))
            .filter(img => !img.closest("summary"));

        // Preserve multi-image galleries
        if (images.length !== 1) return;

        const image = images[0];

        // Preserve image links and captions
        let media = image.closest("figure") ||
                    image.closest("a") ||
                    image;

        if (!topic.contains(media)) return;

        // Preserve image-only containers
        while (
            media.parentElement &&
            media.parentElement !== topic &&
            ["P", "DIV"].includes(media.parentElement.tagName) &&
            !media.parentElement.textContent.trim() &&
            media.parentElement.querySelectorAll("img").length === 1
        ) {
            media = media.parentElement;
        }

        // Extract image before collecting the remaining content
        media.remove();

        const content = Array.from(topic.childNodes)
            .filter(node => node !== summary);

        const layout = document.createElement("div");
        layout.className = "research-topic-split";

        const text = document.createElement("div");
        text.className = "research-topic-text";

        const picture = document.createElement("div");
        picture.className = "research-topic-image";

        content.forEach(node => text.appendChild(node));

        picture.appendChild(media);

        layout.appendChild(text);
        layout.appendChild(picture);

        topic.appendChild(layout);

    });

});