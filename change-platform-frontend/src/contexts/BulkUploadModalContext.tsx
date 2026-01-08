// React
import React, { createContext, useContext, useMemo, useState } from 'react';

export enum TopicsEnum {
  CHANGEIMPACT = 'CHANGEIMPACT',
  STAKEHOLDER = 'STAKEHOLDER',
  COMMUNICATION = 'COMMUNICATION',
}

export const TemplatesMap = {
  // Commented client consent as per US 38724 requirement
  // CLIENTCONSENT: {
  //   id: '1',
  //   value: 'Client consent',
  //   path: 'v1/client-consent',
  // },
  CLIENTLABEL: {
    id: '2',
    value: 'Client labels',
    path: '',
    displayValue: 'client labels',
  },
  ORGANIZATION: {
    id: '3',
    value: 'Organization hierarchy',
    path: 'v2/organization-template',
    displayValue: 'organization hierarchy',
  },
  LOCATION: {
    id: '4',
    value: 'Location hierarchy',
    path: 'v2/locations-template',
    displayValue: 'location hierarchy',
  },
  BUSINESSPROCESSHIERARCHY: {
    id: '5',
    value: 'Business process hierarchy (optional)',
    path: 'v2/business-process-hierarchy-template',
    displayValue: 'business process hierarchy',
  },
  LANGUAGE: {
    id: '6',
    value: 'Languages (optional)',
    path: 'v3/language-template',
    displayValue: 'language',
  },
  // CLIENTLOGO: {
  //   id: '7',
  //   value: 'Client logo (optional)',
  //   path: '',
  // },
  USER: {
    id: '8',
    value: 'User info and access (optional)',
    path: 'v1/userinfo-template',
    displayValue: 'user info and access',
  },
};

type BulkUploadModalContextType = {
  selectedProgram: string;
  selectedProject: string;
  selectedTopic: string;
  selectedAdminTemplate: string;
  updateSelectedProgram: (program: string) => void;
  updateSelectedProject: (project: string) => void;
  updateSelectedTopic: (topic: string) => void;
  updateSelectedAdminTemplate: (template: string) => void;
  setInitialExport: (value: boolean) => void;
  isInitialExport: boolean;
  isBulkUploadProcessStarted: boolean;
  updateBulkUploadProcessStarted: (value: boolean) => void;
};

export const BulkUploadModalContext = createContext<BulkUploadModalContextType>({
  selectedProgram: '',
  selectedProject: '',
  selectedTopic: '',
  selectedAdminTemplate: '',
  updateSelectedProgram: (program: string) => {},
  updateSelectedProject: (project: string) => {},
  updateSelectedTopic: (topic: string) => {},
  updateSelectedAdminTemplate: (template: string) => {},
  setInitialExport: (value: boolean) => {},
  isInitialExport: true,
  isBulkUploadProcessStarted: false,
  updateBulkUploadProcessStarted: (value: boolean) => {},
});

export const BulkUploadModalProvider = ({ children }) => {
  const [selectedProgram, setSelectedProgram] = useState<string>('');
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [selectedAdminTemplate, setSelectedAdminTemplate] = useState<string>('');
  const [isInitialExport, setIsInitialExport] = useState<boolean>(true);
  const [isBulkUploadProcessStarted, setIsBulkUploadProcessStarted] = useState<boolean>(false);

  const updateSelectedProgram = (newProgram: string) => {
    setSelectedProgram(newProgram);
  };

  const updateSelectedProject = (newProject: string) => {
    setSelectedProject(newProject);
  };

  const updateSelectedTopic = (newTopic: string) => {
    setSelectedTopic(newTopic);
  };

  const updateSelectedAdminTemplate = (newTemplate: string) => {
    setSelectedAdminTemplate(newTemplate);
  };

  const updateBulkUploadProcessStarted = (value: boolean) => {
    setIsBulkUploadProcessStarted(value);
  };

  const setInitialExport = (value: boolean) => {
    setIsInitialExport(value);
  };

  const contextValue = useMemo(
    () => ({
      selectedProgram,
      selectedProject,
      selectedTopic,
      selectedAdminTemplate,
      isBulkUploadProcessStarted,
      updateSelectedProgram,
      updateSelectedProject,
      updateSelectedTopic,
      updateSelectedAdminTemplate,
      setInitialExport,
      isInitialExport,
      updateBulkUploadProcessStarted,
    }),
    [
      selectedProgram,
      selectedProject,
      selectedTopic,
      selectedAdminTemplate,
      isInitialExport,
      isBulkUploadProcessStarted,
    ]
  );

  return (
    <BulkUploadModalContext.Provider value={contextValue}>
      {children}
    </BulkUploadModalContext.Provider>
  );
};

export const useBulkUploadModal = () => useContext(BulkUploadModalContext);
