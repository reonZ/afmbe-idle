import { DataModelConstructionContext } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ActiveEffectChangeDataAFMBE } from "active-effect";
import { ActorAFMBE } from "actor/base";
import { BooleanField } from "fields";
import { ItemAFMBE } from "item";
import { TokenDocumentAFMBE } from "misc";
import * as R from "remeda";
import { localize } from "utils";
import {
    CREATURE_MODIFIER_AFFECTS,
    CreatureAFMBE,
    CreatureAttributeField,
    CreatureModifierConstructionContext,
    CreatureModifierData,
    CreatureModifierSchema,
} from ".";
import fields = foundry.data.fields;

class CreatureModifier<TParent extends CreatureAFMBE = CreatureAFMBE> extends foundry.abstract.DataModel<
    TParent,
    CreatureModifierSchema
> {
    constructor(data?: DeepPartial<CreatureModifierData>, options?: CreatureModifierConstructionContext) {
        super(data, options);
    }

    static defineSchema(): CreatureModifierSchema {
        return {
            active: new BooleanField(),
            affects: new fields.StringField({
                required: true,
                nullable: false,
                initial: CREATURE_MODIFIER_AFFECTS[0],
                choices: () => R.mapValues(CONFIG.AFMBE.ACTOR.CREATURE.MODIFIER.AFFECTS, R.prop("label")),
            }),
            label: new fields.StringField({
                required: true,
                nullable: false,
                blank: false,
                initial: () => localize("afmbe.actor.creature.modifier.label"),
            }),
            origin: new fields.DocumentUUIDField({
                type: "Item",
            }),
            targets: new fields.SchemaField({
                attribute: new CreatureAttributeField({
                    nullable: true,
                    required: false,
                }),
                traits: new fields.ArrayField(
                    new fields.StringField({
                        required: true,
                        nullable: false,
                        blank: false,
                    }),
                ),
            }),
            value: new fields.NumberField({
                required: true,
                nullable: false,
                initial: 0,
                integer: true,
            }),
        };
    }

    get actor(): TParent {
        return this.parent;
    }
}

interface CreatureModifier<TParent extends CreatureAFMBE = CreatureAFMBE> extends Omit<CreatureModifierData, "value"> {
    value: number;
}

class CreatureModifiersField extends fields.SchemaField<CreatureModifierSchema> {
    constructor() {
        super(CreatureModifier.defineSchema());
    }

    test<T extends CreatureModifier[]>(value: T): T | undefined {
        return value;
    }

    applyChange<T>(
        current: T,
        actor: CreatureAFMBE,
        change: ActiveEffectChangeDataAFMBE<CreatureModifierData>,
    ): T | undefined {
        const data = change.value;
        if (!R.isObjectType(data) || !R.isArray(current)) return;

        const item = change.effect?.item;
        const value = game.afmbe.fields.resolver.resolve(data.value, {
            processOptions: { step: 1 },
            replacementData: game.afmbe.fields.resolver.createReplacementData({
                actor,
                item,
                origin: change.effect?.system.origin,
            }),
        });

        const source: CreatureModifierData = {
            ...data,
            label: change.value.label || item?.name || localize("afmbe.actor.creature.modifier.label"),
            origin: item?.uuid ?? null,
            value,
        };

        const context: CreatureModifierConstructionContext = {
            item,
            origin: change.effect?.system.origin,
            parent: actor,
        };

        const modifier = new CreatureModifier(source, context);
        return current.concat(modifier) as T;
    }
}

export { CreatureModifier, CreatureModifiersField };
