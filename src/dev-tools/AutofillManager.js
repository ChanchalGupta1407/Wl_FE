/**
 * Autofill Persona Engine
 * -----------------------
 * Consumes form schemas from FormSchemaRegistry to apply preset
 * or randomly-generated personas to forms.
 */
import { getSchema, indianLocations } from './FormSchemaRegistry';

/**
 * Apply a preset persona to a form.
 * @param {string} formId - The registered form schema ID (e.g. 'register')
 * @param {string} role - Current role context
 * @param {number} index - Persona index
 * @param {Function} setFormData - React state setter
 * @param {string} devEmail - Base email for aliasing
 * @param {boolean} isPatch - If true, only fill empty fields
 * @returns {{ persona: object, name: string }} Applied persona info
 */
export const applyPersona = (formId, role, index, setFormData, devEmail, isPatch = false) => {
  const schema = getSchema(formId);
  if (!schema) {
    console.warn(`[AutofillManager] No schema found for formId: ${formId}`);
    return null;
  }

  const roleKey = schema.resolveRole(role);
  const personaList = schema.getPersonas(role);
  const selectedPersona = personaList[index % personaList.length];

  const email = schema.generateEmail(roleKey, devEmail);
  const password = schema.generatePassword();

  const fullData = { ...selectedPersona, email, password };

  setFormData((prev) => {
    const next = { ...prev };
    Object.entries(fullData).forEach(([key, value]) => {
      // For address (nested), we deep merge or check each sub-field
      if (key === 'address' && typeof value === 'object') {
        next.address = { ...next.address };
        Object.entries(value).forEach(([subKey, subVal]) => {
          if (!isPatch || !next.address[subKey]) {
            next.address[subKey] = subVal;
          }
        });
      } else {
        if (!isPatch || !next[key]) {
          next[key] = value;
        }
      }
    });
    return next;
  });

  return { persona: selectedPersona, name: selectedPersona.name };
};

/**
 * Generate a fully random persona using @faker-js/faker.
 * Faker is lazily imported so it is NEVER included in production bundles.
 * Uses fakerEN_IN for Indian locale (v9 compatible).
 *
 * @param {string} formId - The registered form schema ID
 * @param {string} role - Current role context
 * @param {Function} setFormData - React state setter
 * @param {string} devEmail - Base email for aliasing
 * @param {boolean} isPatch - If true, only fill empty fields
 * @returns {Promise<{ persona: object, name: string }>} Generated persona info
 */
export const generateRandomPersona = async (
  formId,
  role,
  setFormData,
  devEmail,
  isPatch = false,
) => {
  const schema = getSchema(formId);
  if (!schema) {
    console.warn(`[AutofillManager] No schema found for formId: ${formId}`);
    return null;
  }

  // Correct v9 import — named locale export
  const { fakerEN_IN: faker } = await import('@faker-js/faker');

  const roleKey = schema.resolveRole(role);
  const loc = faker.helpers.arrayElement(indianLocations);

  // Shared fields
  const persona = {
    name: faker.person.fullName(),
    contact_no: `${faker.helpers.arrayElement(['6', '7', '8', '9'])}${faker.string.numeric(9)}`,
    address: {
      street: `${faker.location.buildingNumber()}, ${faker.location.street()}`,
      city: loc.city,
      state: loc.state,
      pincode: `${loc.pinPrefix}${faker.string.numeric(2)}`,
      country: 'India',
    },
  };

  // Role-specific fields
  const roleGenerator = schema.getRoleGenerator(role);
  Object.assign(persona, roleGenerator(faker));

  // Post-generators
  persona.email = schema.generateEmail(roleKey, devEmail);
  persona.password = schema.generatePassword();

  setFormData((prev) => {
    const next = { ...prev };
    Object.entries(persona).forEach(([key, value]) => {
      if (key === 'address' && typeof value === 'object') {
        next.address = { ...next.address };
        Object.entries(value).forEach(([subKey, subVal]) => {
          if (!isPatch || !next.address[subKey]) next.address[subKey] = subVal;
        });
      } else {
        if (!isPatch || !next[key]) next[key] = value;
      }
    });
    return next;
  });

  return { persona, name: persona.name };
};

/**
 * Generate a stress-test persona with random "garbage" data to check UI resilience.
 */
export const generateStressPersona = async (formId, role, setFormData) => {
  const schema = getSchema(formId);
  if (!schema) return null;

  const { faker } = await import('@faker-js/faker');

  const generateGarbage = (length = 20) => {
    const types = ['long', 'numeric', 'special', 'mixed'];
    const type = faker.helpers.arrayElement(types);

    switch (type) {
      case 'long':
        return faker.lorem.sentence(length).repeat(2);
      case 'numeric':
        return faker.string.numeric(length * 2);
      case 'special':
        return '!@#$%^&*()_+=-`~[]\\{}|;\':",./<>?'.repeat(Math.ceil(length / 10));
      case 'mixed':
      default:
        return faker.internet.password({ length: length * 2, memorable: false, pattern: /\w/ });
    }
  };

  const stressData = {
    name: generateGarbage(10),
    contact_no: faker.string.numeric(10),
    email: `stress_${faker.string.alphanumeric(10)}@${faker.string.alphanumeric(20)}.test`,
    password: generateGarbage(12),
    address: {
      street: generateGarbage(15),
      city: generateGarbage(8),
      state: generateGarbage(8),
      pincode: faker.string.numeric(6),
      country: generateGarbage(8),
    },
  };

  // Add role specific stress
  if (role === 'entity_manager') {
    stressData.entity_name = generateGarbage(12);
  } else if (role === 'organisation' || role === 'organization') {
    stressData.companyName = generateGarbage(12);
  }

  setFormData((prev) => ({ ...prev, ...stressData }));
  return { persona: stressData, name: 'STRESS TEST ⚠️' };
};

/**
 * Export current form data to clipboard.
 */
export const exportToClipboard = async (formData) => {
  try {
    const cleanData = { ...formData };
    // Remove local UI states if they were mistakenly included
    delete cleanData.emailError;
    delete cleanData.contactError;

    await navigator.clipboard.writeText(JSON.stringify(cleanData, null, 2));
    return true;
  } catch (err) {
    console.error('Export failed:', err);
    return false;
  }
};

/**
 * Import form data from clipboard.
 */
export const importFromClipboard = async (setFormData) => {
  try {
    const text = await navigator.clipboard.readText();
    const data = JSON.parse(text);
    if (typeof data !== 'object' || data === null) throw new Error('Invalid JSON object');

    setFormData((prev) => ({ ...prev, ...data }));
    return true;
  } catch (err) {
    console.error('Import failed:', err);
    return false;
  }
};

/**
 * Reset form to initial state.
 */
export const resetForm = (setFormData, initialData) => {
  setFormData(initialData);
};

/**
 * Get preset personas for a given form + role combo.
 * Convenience accessor for the UI.
 */
export const getPersonas = (formId, role) => {
  const schema = getSchema(formId);
  if (!schema) return [];
  return schema.getPersonas(role);
};
