import { CharacterDataModel, CharacterDataSource, CREATURE_ATTRIBUTES } from "actor";
import { BooleanField, PositiveIntegerField, RequiredHTMLField } from "fields";
import * as R from "remeda";
import {
    MemberAFMBE,
    MEMBER_CATEGORY,
    MemberAttributes,
    MemberDataSchema,
    MemberDataSource,
    MemberExperience,
} from ".";
import fields = foundry.data.fields;

class MemberDataModel<TParent extends MemberAFMBE = MemberAFMBE> extends CharacterDataModel<TParent, MemberDataSchema> {
    static defineSchema(): MemberDataSchema {
        return {
            ...super.defineSchema(),
            attributes: new fields.SchemaField({
                ...R.fromKeys(CREATURE_ATTRIBUTES, () => {
                    return new fields.SchemaField({
                        base: new PositiveIntegerField(),
                        drawback: new PositiveIntegerField(),
                        improved: new BooleanField(),
                    });
                }),
            }),
            details: new fields.SchemaField({
                description: new RequiredHTMLField(),
                personality: new RequiredHTMLField(),
                quote: new RequiredHTMLField(),
            }),
            experience: new fields.SchemaField({
                total: new PositiveIntegerField(),
                value: new PositiveIntegerField(),
            }),
            category: new fields.StringField({
                required: true,
                nullable: false,
                initial: MEMBER_CATEGORY[0],
                choices: MEMBER_CATEGORY,
            }),
        };
    }

    prepareBaseData(): void {
        super.prepareBaseData();

        this.attributes = new MemberAttributes(this.parent);
        this.experience = new MemberExperience(this.parent);
    }
}

interface MemberDataModel<TParent extends MemberAFMBE = MemberAFMBE> extends Omit<
    MemberDataSource,
    keyof CharacterDataSource | "attributes" | "experience"
> {
    attributes: MemberAttributes;
    experience: MemberExperience;
}

export { MemberDataModel };
