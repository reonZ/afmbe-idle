import { DataModelConstructionContext } from "@7h3laughingman/foundry-types/common/abstract/_module.mjs";
import { ModelPropsFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { BooleanField, ResolvableValueField } from "fields";
import { ItemAFMBE } from "item";
import * as R from "remeda";
import { localize } from "utils";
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
    origin: Maybe<ItemAFMBE>;

    constructor(
        data?: DeepPartial<Omit<CreatureModifierData, "value"> & { value?: string | number }>,
        options?: DataModelConstructionContext<TParent> & { origin?: ItemAFMBE | null },
    ) {
        super(data, options);

        this.origin = options?.origin;
        this.label = CreatureModifier.computeLabel(this, this.item);
    }

    static defineSchema(): CreatureModifierSchema {
        return {
            active: new BooleanField({
                label: "afmbe.actor.creature.modifier.active",
            }),
            affects: new fields.StringField({
                required: true,
                nullable: false,
                initial: CREATURE_MODIFIER_AFFECTS[0],
                choices: () => R.mapValues(CONFIG.AFMBE.ACTOR.CREATURE.MODIFIER.AFFECTS, R.prop("label")),
                label: "afmbe.actor.creature.modifier.affects.label",
            }),
            label: new fields.StringField({
                required: true,
                nullable: false,
                blank: true,
                trim: true,
                initial: "",
                label: "afmbe.effect.label",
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
            value: new ResolvableValueField(),
        };
    }

    static computeLabel(data: { label?: string }, item?: ItemAFMBE | null) {
        return data.label?.trim() || item?.name || localize("afmbe.actor.creature.modifier.label");
    }

    get actor(): TParent {
        return this.parent;
    }

    get item(): Maybe<ItemAFMBE> {
        return this.origin;
    }

    get resolvedValue(): number {
        return game.afmbe.fields.resolver.resolve(this.value, {
            processOptions: { step: 1 },
            replacementData: { actor: this.actor, item: this.item },
        });
    }

    clone(data?: DeepPartial<CreatureModifierData>, context?: DataModelConstructionContext<TParent>): this {
        const source = foundry.utils.mergeObject(this.toObject(), data, {
            insertKeys: false,
            applyOperators: true,
            inplace: true,
        });
        return new CreatureModifier(source, { ...context, parent: this.parent, origin: this.origin }) as this;
    }
}

interface CreatureModifier<
    TParent extends CreatureAFMBE = CreatureAFMBE,
> extends ModelPropsFromSchema<CreatureModifierSchema> {}

export { CreatureModifier };
