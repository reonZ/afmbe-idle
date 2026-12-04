import type { ChatMessageAFMBE, ChatMessageDataShema } from ".";

abstract class ChatMessageDataModel<TSchema extends ChatMessageDataShema> extends foundry.abstract.TypeDataModel<
    ChatMessageAFMBE | null,
    TSchema
> {
    static defineSchema(): ChatMessageDataShema {
        return {};
    }

    get classes(): string[] {
        return [];
    }

    abstract getContent(): Promise<string>;

    attachListeners(html: HTMLElement) {
        const actionElements = html.querySelectorAll<HTMLElement>("[data-action]");

        for (const el of actionElements) {
            el.addEventListener("click", (event) => {
                const action = el.dataset.action as string;
                this.onActionClick(action, el, event);
            });
        }
    }

    onActionClick(action: string, el: HTMLElement, event: PointerEvent) {
        switch (action) {
            case "open-sheet": {
                return this.openSheetFromElement(el);
            }
        }
    }

    async openSheetFromElement(el: HTMLElement) {
        const uuid = el.dataset.uuid;
        const document = await fromUuid(uuid ?? "");

        if (document && "sheet" in document && document.sheet instanceof foundry.applications.api.DocumentSheetV2) {
            document.sheet.render(true);
        }
    }
}

interface ChatMessageDataModel<TSchema extends ChatMessageDataShema> {
    readonly parent: ChatMessageAFMBE;
}

export { ChatMessageDataModel };
