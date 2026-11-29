import { DataField } from "@7h3laughingman/foundry-types/client/data/fields.mjs";
import { HelperDelegate, HelperOptions } from "handlebars";
import * as R from "remeda";

function templateLocalize(...args: Parameters<HelperDelegate>): string {
    if (args.length < 2) return "";

    const options = args.at(-1) as HelperOptions;
    const path = R.map(args.slice(0, -1), (str) => {
        return str instanceof Handlebars.SafeString ? str.toString() : str;
    });

    return _loc(R.join(path, "."), options.hash);
}

function templateDot(...args: Parameters<HelperDelegate>): unknown {
    if (args.length < 3) return;

    const parent = args[0];
    if (!R.isObjectType(parent)) return;

    const path = R.join(args.slice(1, -1), ".");
    return foundry.utils.getProperty(parent, path);
}

function templateFormInputLabel(field: DataField, options: HelperOptions): Handlebars.SafeString | undefined {
    if (!field) {
        console.error("Non-existent data field provided to {{formInputLabel}} handlebars helper.");
        return;
    }

    if (!options.hash.id && options.hash.rootId) {
        options.hash.id = `${options.hash.rootId}-${field.fieldPath}`;
    }

    options.hash.localize ??= true;
    options.hash.placeholder ??= options.hash.value;

    const label = document.createElement("label");

    if (options.hash.id) {
        label.setAttribute("for", options.hash.id);
    }

    label.innerText = _loc(options.hash.label || field.label);

    try {
        const input = Handlebars.helpers.formInput(field, options) as Handlebars.SafeString;
        return new Handlebars.SafeString(label.outerHTML + input.toString());
    } catch (error: any) {
        console.error(error);
    }
}

export default {
    dot: templateDot,
    formInputLabel: templateFormInputLabel,
    localize: templateLocalize,
};
