import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Language = "es" | "en";

interface Translations {
  common: {
    appName: string;
    loading: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    add: string;
    search: string;
    filter: string;
    all: string;
    today: string;
    thisWeek: string;
    thisMonth: string;
    language: string;
    error: string;
  };
  validation: {
    required: string;
    invalidEmail: string;
    minChars: string;
    passwordsNoMatch: string;
    invalidDate: string;
  };
  auth: {
    login: string;
    register: string;
    email: string;
    password: string;
    confirmPassword: string;
    noAccount: string;
    hasAccount: string;
    loginButton: string;
    registerButton: string;
    invalidCredentials: string;
    accountError: string;
  };
  header: {
    addBirthday: string;
    emailSettings: string;
    logout: string;
    yourAccount: string;
  };
  birthdays: {
    title: string;
    person: string;
    people: string;
    todayLabel: string;
    soonLabel: string;
    inDays: string;
    day: string;
    days: string;
    turnsYears: string;
    todayIsTheDay: string;
    noBirthdays: string;
    noResults: string;
    addFirst: string;
  };
  tags: {
    family: string;
    friends: string;
    work: string;
    other: string;
    allTags: string;
  };
  addBirthday: {
    title: string;
    manualTab: string;
    importTab: string;
    nameLabel: string;
    namePlaceholder: string;
    dateLabel: string;
    tagLabel: string;
    selectTag: string;
    addButton: string;
    addedSuccess: string;
  };
  import: {
    title: string;
    description: string;
    dragDrop: string;
    or: string;
    selectFile: string;
    supportedFormats: string;
    importButton: string;
    importing: string;
    success: string;
    contactsImported: string;
  };
  emailSettings: {
    title: string;
    description: string;
    enableReminders: string;
    destinationEmail: string;
    timing: string;
    sameDay: string;
    dayBefore: string;
    hour: string;
    preview: string;
    previewSubject: string;
    previewBody: string;
    saveButton: string;
    savedSuccess: string;
  };
  editDialog: {
    title: string;
    deleteConfirm: string;
    deleteWarning: string;
    updateSuccess: string;
    deleteSuccess: string;
  };
}

const translations: Record<Language, Translations> = {
  es: {
    common: {
      appName: "Cumpleaños",
      loading: "Cargando...",
      save: "Guardar",
      cancel: "Cancelar",
      delete: "Eliminar",
      edit: "Editar",
      add: "Añadir",
      search: "Buscar...",
      filter: "Filtrar",
      all: "Todos",
      today: "Hoy",
      thisWeek: "Esta semana",
      thisMonth: "Este mes",
      language: "Idioma",
      error: "Error",
    },
    validation: {
      required: "Este campo es requerido",
      invalidEmail: "Email inválido",
      minChars: "Mínimo 6 caracteres",
      passwordsNoMatch: "Las contraseñas no coinciden",
      invalidDate: "Fecha inválida (ddmmaaaa)",
    },
    auth: {
      login: "Iniciar sesión",
      register: "Registrarse",
      email: "Correo electrónico",
      password: "Contraseña",
      confirmPassword: "Confirmar contraseña",
      noAccount: "¿No tienes cuenta?",
      hasAccount: "¿Ya tienes cuenta?",
      loginButton: "Entrar",
      registerButton: "Crear cuenta",
      invalidCredentials: "Credenciales inválidas",
      accountError: "Error al crear la cuenta",
    },
    header: {
      addBirthday: "Añadir",
      emailSettings: "Email",
      logout: "Cerrar sesión",
      yourAccount: "Tu cuenta",
    },
    birthdays: {
      title: "Cumpleaños",
      person: "persona",
      people: "personas",
      todayLabel: "Hoy",
      soonLabel: "Pronto",
      inDays: "En",
      day: "día",
      days: "días",
      turnsYears: "Cumple",
      todayIsTheDay: "¡Hoy es el día!",
      noBirthdays: "No tienes cumpleaños guardados",
      noResults: "No se encontraron resultados para",
      addFirst: "Añade tu primer cumpleaños para empezar",
    },
    tags: {
      family: "Familia",
      friends: "Amigos",
      work: "Trabajo",
      other: "Otros",
      allTags: "Todas las etiquetas",
    },
    addBirthday: {
      title: "Añadir cumpleaños",
      manualTab: "Manual",
      importTab: "Importar",
      nameLabel: "Nombre",
      namePlaceholder: "Nombre de la persona",
      dateLabel: "Fecha de nacimiento",
      tagLabel: "Etiqueta",
      selectTag: "Seleccionar etiqueta",
      addButton: "Añadir cumpleaños",
      addedSuccess: "Cumpleaños añadido correctamente",
    },
    import: {
      title: "Importar desde Excel",
      description: "Sube un archivo Excel con columnas: Nombre, Fecha de nacimiento, Etiqueta (opcional)",
      dragDrop: "Arrastra y suelta tu archivo aquí",
      or: "o",
      selectFile: "Seleccionar archivo",
      supportedFormats: "Formatos soportados: .xlsx, .xls",
      importButton: "Importar",
      importing: "Importando...",
      success: "Importación completada",
      contactsImported: "contactos importados",
    },
    emailSettings: {
      title: "Recordatorios por email",
      description: "Configura cuándo recibir recordatorios de cumpleaños",
      enableReminders: "Activar recordatorios",
      destinationEmail: "Email de destino",
      timing: "Cuándo enviar",
      sameDay: "El mismo día",
      dayBefore: "Un día antes",
      hour: "Hora de envío",
      preview: "Vista previa del email",
      previewSubject: "Asunto",
      previewBody: "Cuerpo del mensaje",
      saveButton: "Guardar configuración",
      savedSuccess: "Configuración guardada correctamente",
    },
    editDialog: {
      title: "Editar contacto",
      deleteConfirm: "¿Eliminar contacto?",
      deleteWarning: "Esta acción no se puede deshacer",
      updateSuccess: "Contacto actualizado",
      deleteSuccess: "Contacto eliminado",
    },
  },
  en: {
    common: {
      appName: "Birthdays",
      loading: "Loading...",
      save: "Save",
      cancel: "Cancel",
      delete: "Delete",
      edit: "Edit",
      add: "Add",
      search: "Search...",
      filter: "Filter",
      all: "All",
      today: "Today",
      thisWeek: "This week",
      thisMonth: "This month",
      language: "Language",
      error: "Error",
    },
    validation: {
      required: "This field is required",
      invalidEmail: "Invalid email",
      minChars: "Minimum 6 characters",
      passwordsNoMatch: "Passwords do not match",
      invalidDate: "Invalid date (ddmmyyyy)",
    },
    auth: {
      login: "Log in",
      register: "Register",
      email: "Email address",
      password: "Password",
      confirmPassword: "Confirm password",
      noAccount: "Don't have an account?",
      hasAccount: "Already have an account?",
      loginButton: "Log in",
      registerButton: "Create account",
      invalidCredentials: "Invalid credentials",
      accountError: "Error creating account",
    },
    header: {
      addBirthday: "Add",
      emailSettings: "Email",
      logout: "Log out",
      yourAccount: "Your account",
    },
    birthdays: {
      title: "Birthdays",
      person: "person",
      people: "people",
      todayLabel: "Today",
      soonLabel: "Soon",
      inDays: "In",
      day: "day",
      days: "days",
      turnsYears: "Turning",
      todayIsTheDay: "Today's the day!",
      noBirthdays: "No birthdays saved yet",
      noResults: "No results found for",
      addFirst: "Add your first birthday to get started",
    },
    tags: {
      family: "Family",
      friends: "Friends",
      work: "Work",
      other: "Other",
      allTags: "All tags",
    },
    addBirthday: {
      title: "Add birthday",
      manualTab: "Manual",
      importTab: "Import",
      nameLabel: "Name",
      namePlaceholder: "Person's name",
      dateLabel: "Date of birth",
      tagLabel: "Tag",
      selectTag: "Select tag",
      addButton: "Add birthday",
      addedSuccess: "Birthday added successfully",
    },
    import: {
      title: "Import from Excel",
      description: "Upload an Excel file with columns: Name, Date of birth, Tag (optional)",
      dragDrop: "Drag and drop your file here",
      or: "or",
      selectFile: "Select file",
      supportedFormats: "Supported formats: .xlsx, .xls",
      importButton: "Import",
      importing: "Importing...",
      success: "Import complete",
      contactsImported: "contacts imported",
    },
    emailSettings: {
      title: "Email reminders",
      description: "Set when to receive birthday reminders",
      enableReminders: "Enable reminders",
      destinationEmail: "Destination email",
      timing: "When to send",
      sameDay: "On the day",
      dayBefore: "Day before",
      hour: "Send time",
      preview: "Email preview",
      previewSubject: "Subject",
      previewBody: "Message body",
      saveButton: "Save settings",
      savedSuccess: "Settings saved successfully",
    },
    editDialog: {
      title: "Edit contact",
      deleteConfirm: "Delete contact?",
      deleteWarning: "This action cannot be undone",
      updateSuccess: "Contact updated",
      deleteSuccess: "Contact deleted",
    },
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("language");
    return (saved as Language) || "es";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: translations[language],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
