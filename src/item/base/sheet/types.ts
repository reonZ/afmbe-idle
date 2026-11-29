import type {
    DocumentSheetConfiguration,
    DocumentSheetRenderContext,
    DocumentSheetRenderOptions,
} from "@7h3laughingman/foundry-types/client/applications/api/document-sheet.mjs";
import type { ActorAFMBE } from "actor";
import type { ItemAFMBE } from "..";
import type { ActiveEffectTypeId } from "active-effect";
import type { PositiveIntegerField } from "fields";
import type { DataField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";

type ItemSheetPart = "description" | "effects" | "header" | "tabs";

type ItemSheetRenderOptions = DocumentSheetRenderOptions;

type ItemSheetEffect = {
    fields: Record<string, DataField>;
    id: string;
    index: number;
    options: Record<string, any>;
    rootId: string;
    template: string;
    title: string;
    value: JSONValue;
};

type ItemSheetRenderContext = DocumentSheetRenderContext & {
    actor?: ActorAFMBE | null;
    description?: { enriched: string; value: string };
    effects?: ItemSheetEffect[];
    effectTypes?: SelectOption<ActiveEffectTypeId>[];
    isOwned?: boolean;
    item?: ItemAFMBE;
    level?: { field: PositiveIntegerField; max?: number; value: number };
};

type ItemSheetLevel = {
    label: string;
    max: number | "any";
    min: number | "any";
    name: string;
    value: number;
};

type ItemSheetConfiguration = DocumentSheetConfiguration;

export type {
    ItemSheetConfiguration,
    ItemSheetEffect,
    ItemSheetLevel,
    ItemSheetPart,
    ItemSheetRenderContext,
    ItemSheetRenderOptions,
};
