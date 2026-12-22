import { baseFieldMeta } from '../labTestConfig/BaseFieldConfig';
import { IComponentConfig } from '../types/ComponentConfig';
import { getConfigByViewType } from '../utils/FieldUtils';
import { IBaseFieldMeta } from '../types/BaseFieldMeta';
import RenderFields from './RenderFields';
import { baseFieldMeta as regionBaseFieldMeta } from '../customizationConfig/BaseFieldConfig';
import { IComponentConfig as ICustomizationComponentConfig } from '../types/CustomizationComponentConfig';
import { getConfigByViewType as getCustomizationConfigViewType } from '../utils/CustomizationFieldUtils';
import { CULTURE_KEYS, withLanguage } from '../utils/CultureFields';
import useSecondLanguage, { NO_LANGUAGE_NAME } from '../../../hooks/useSecondLanguage';
import ContextRuleFields from './fieldUI/ContextRuleFields';

/**
 * Renders a group of fields based on the provided configuration.
 * @param {any} props - The props for the RenderFieldGroups component
 * @param {any} props.obj - The object containing the fields to render
 * @param {string} props.name - The name of the form
 * @param {any} props.form - The form object
 * @param {any} props.unAddedFields - The unadded fields
 * @param {any} props.targetIds - The target ids
 */
const RenderFieldGroups = ({
  obj,
  name,
  form,
  unAddedFields,
  targetIds,
  isNew,
  newlyAddedIds,
  handleUpdateFieldName,
  isFieldNameChangable,
  addNewFieldDisabled,
  hashFieldIdsWithTitle,
  hashFieldIdsWithFieldName,
  isCustomizationForm = false,
  isWorkFlowCustomization = false
}: any) => {
  const languageName = useSecondLanguage()?.name || NO_LANGUAGE_NAME;
  let componentConfig: IComponentConfig | ICustomizationComponentConfig;

  if (isCustomizationForm) {
    componentConfig = getCustomizationConfigViewType(obj?.viewType);
  } else {
    componentConfig = getConfigByViewType(obj?.viewType);
  }
  return (
    <>
      {Object.keys(obj)
        .sort((fieldA: string, fieldB: string) => {
          if (isCustomizationForm) {
            return (
              (regionBaseFieldMeta[fieldA as keyof IBaseFieldMeta]?.order || 0) -
              (regionBaseFieldMeta[fieldB as keyof IBaseFieldMeta]?.order || 0)
            );
          }
          return (
            (baseFieldMeta[fieldA as keyof IBaseFieldMeta]?.order || 0) -
            (baseFieldMeta[fieldB as keyof IBaseFieldMeta]?.order || 0)
          );
        })
        .map((field) => {
          // Second-language text is offered on every view type of the region builder, whichever fields the type lists
          const isCultureField = isCustomizationForm && !isWorkFlowCustomization && CULTURE_KEYS.includes(field);
          // UHIS-3411: a field that carries a gestational-age rule gets its editor in the region builder
          if (isCustomizationForm && !isWorkFlowCustomization && field === 'contextRule') {
            return <ContextRuleFields key={field} name={`${name}.${field}`} obj={obj} />;
          }
          if (isCultureField || componentConfig.customizableFieldMeta.hasOwnProperty(field)) {
            const inputProps = {
              ...(isCustomizationForm
                ? regionBaseFieldMeta[field as keyof IBaseFieldMeta]
                : baseFieldMeta[field as keyof IBaseFieldMeta]),
              ...componentConfig.customizableFieldMeta[field as keyof IBaseFieldMeta],
              ...(isCustomizationForm ? { disabled: obj.readOnly === true } : {})
            };
            if (isCultureField) inputProps.label = withLanguage(inputProps.label, languageName);
            return (
              <RenderFields
                key={field}
                obj={obj}
                name={name}
                form={form}
                fieldName={field}
                inputProps={inputProps}
                unAddedFields={unAddedFields}
                targetIds={targetIds}
                isNew={isNew}
                newlyAddedIds={newlyAddedIds}
                handleUpdateFieldName={handleUpdateFieldName}
                isFieldNameChangable={isFieldNameChangable}
                addNewFieldDisabled={addNewFieldDisabled}
                hashFieldIdsWithTitle={hashFieldIdsWithTitle}
                hashFieldIdsWithFieldName={hashFieldIdsWithFieldName}
                isCustomizationForm={isCustomizationForm}
                isWorkFlowCustomization={isWorkFlowCustomization}
              />
            );
          } else {
            return null;
          }
        })}
    </>
  );
};

export default RenderFieldGroups;
