import { BooleanField } from "fields";
import { ItemAFMBE } from "item";
import * as R from "remeda";
import { getDocumentFromUUIDSync } from "utils";
import {
    CREATURE_MODIFIER_AFFECTS,
    CreatureAFMBE,
    CreatureAttributeField,
    CreatureModifierData,
    CreatureModifierSchema,
} from ".";
import fields = foundry.data.fields;

class CreatureModifier<TParent extends CreatureAFMBE = CreatureAFMBE> extends foundry.abstract.DataModel<
    TParent,
    CreatureModifierSchema
> {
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
                blank: true,
                trim: true,
                initial: "",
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
            value: new fields.StringField({
                required: true,
                nullable: false,
                blank: false,
                initial: "0",
            }),
        };
    }

    get actor(): TParent {
        return this.parent;
    }

    get item(): ItemAFMBE | null {
        return getDocumentFromUUIDSync("Item", this.origin);
    }

    get resolvedValue(): number {
        return game.afmbe.fields.resolver.resolve(this.value, {
            processOptions: { step: 1 },
            replacementData: { actor: this.actor, item: this.item },
        });
    }

    //     _initialize(options?: Record<string, unknown>): void {
    //         super._initialize(options);
    //
    //         this.label = this.label || this.item?.name || localize("afmbe.actor.creature.modifier.label");
    //     }
}

interface CreatureModifier<TParent extends CreatureAFMBE = CreatureAFMBE> extends CreatureModifierData {}

export { CreatureModifier };
