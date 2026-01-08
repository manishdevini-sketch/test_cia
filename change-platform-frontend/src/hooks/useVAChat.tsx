'use client';

// react
import { FormEvent, useEffect, useState } from 'react';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  VAChatRequest,
  VaChatAccessDimension,
  VaChatCategory,
  setIsLoadingContent,
} from 'src/redux/slices/cid';
import { setMessages as vaSetMessages } from 'src/redux/slices/va';
import { dispatch } from 'src/redux/store';

// utils
import fetcher from 'src/utils/fetcher';
import { postFetcher } from 'src/utils/postFetcher';
import { isEmptyObject } from 'src/utils/validate';
// types
import { CHAT_ROLES, UIChatMessage } from 'src/@types/paretosChat';

// config
import config from '@/config';

// hooks
import useAuth from 'src/hooks/useAuth';
import useClientLabel from 'src/hooks/backend/useClientLabel';

// constants
import { DiscoverabilityCategory } from 'src/constants/insightsDashboard';
import { Levels } from 'src/constants/levels';
import { getDiscoverabilityType } from 'src/utils/utils';

async function fetchDiscoverability(
  accessDimension: string,
  clientId?: string,
  cardCategory?: DiscoverabilityCategory,
  clientLabel?: { level01: string; level02: string; level03: string; level04: string }
) {
  let discoverabilityData;

  if (clientId === undefined) return null;

  const type = cardCategory ? getDiscoverabilityType(cardCategory) : null;

  const result = await fetcher(
    `${config.apiBaseUrl}/cid/v3/list-programs-projects?clientId=${clientId}&accessDimension=${accessDimension}&type=${type}`
  );

  const discoverabilityResult =
    result.success && result.data && !isEmptyObject(result.data) ? result.data : null;

  if (type === 'summary') {
    if (accessDimension === VaChatAccessDimension.PROJECT) {
      discoverabilityData = discoverabilityResult
        ? (() => {
            const top5ProjectsSummary = discoverabilityResult?.top5ProjectsSummary ?? null;

            const projectList = discoverabilityResult?.projects
              ? discoverabilityResult?.projects.map((project) => ({
                  projectId: project.id,
                  projectName: project.name,
                  programId: project.programId,
                  programName: project.programName,
                }))
              : [];
            return {
              top5Projects: top5ProjectsSummary,
              projects: projectList,
            };
          })()
        : null;
    }

    if (accessDimension === VaChatAccessDimension.PROGRAM) {
      discoverabilityData = discoverabilityResult
        ? {
            top5Programs: discoverabilityResult?.top5ProgramsSummary ?? null,
            programs: discoverabilityResult?.programs
              ? discoverabilityResult.programs.map((program) => ({
                  programId: program.id,
                  programName: program.name,
                }))
              : [],
          }
        : null;
    }

    if (accessDimension === VaChatAccessDimension.STAKEHOLDER) {
      const shgLevels = [
        ...(discoverabilityResult?.level01?.map((levels1) => ({
          ...levels1,
          level: clientLabel?.level01,
        })) ?? []),
        ...(discoverabilityResult?.level02?.map((levels2) => ({
          ...levels2,
          level: clientLabel?.level02,
        })) ?? []),
        ...(discoverabilityResult?.level03?.map((levels3) => ({
          ...levels3,
          level: clientLabel?.level03,
        })) ?? []),
        ...(discoverabilityResult?.level04?.map((levels4) => ({
          ...levels4,
          level: clientLabel?.level04,
        })) ?? []),
      ];
      discoverabilityData = discoverabilityResult
        ? {
            top5Stakeholders:
              discoverabilityResult?.top5stakeholderL3Summary?.map((item) => ({
                ...item,
                level: clientLabel?.level03,
              })) ?? null,
            stakeholders: shgLevels
              ? shgLevels.map((stakehodler) => {
                  const stakeholderData = {
                    stakehodlerId: stakehodler.id,
                    stakehodlerName: stakehodler.name,
                    level: stakehodler.level,
                  };

                  if (stakehodler.level === clientLabel?.level04) {
                    const enhancedData: any = { ...stakeholderData };

                    if ('programName' in stakehodler)
                      enhancedData.programName = stakehodler.programName;
                    if ('programId' in stakehodler) enhancedData.programId = stakehodler.programId;
                    if ('projectName' in stakehodler)
                      enhancedData.projectName = stakehodler.projectName;
                    if ('projectId' in stakehodler) enhancedData.projectId = stakehodler.projectId;

                    return enhancedData;
                  }

                  return stakeholderData;
                })
              : [],
            levels: clientLabel
              ? [
                  {
                    id: `client-label-${Math.random()}`,
                    name: clientLabel?.level01,
                    level: Levels.Level01,
                  },
                  {
                    id: `client-label-${Math.random()}`,
                    name: clientLabel?.level02,
                    level: Levels.Level02,
                  },
                  {
                    id: `client-label-${Math.random()}`,
                    name: clientLabel?.level03,
                    level: Levels.Level03,
                  },
                  {
                    id: `client-label-${Math.random()}`,
                    name: clientLabel?.level04,
                    level: Levels.Level04,
                  },
                ]
              : null,
          }
        : null;
    }
  } else if (type == 'keyThemes' || type == 'knowFeelDo') {
    const shgLevels = [
      ...(discoverabilityResult?.level01?.map((levels1) => ({
        ...levels1,
        level: clientLabel?.level01,
      })) ?? []),
      ...(discoverabilityResult?.level02?.map((levels2) => ({
        ...levels2,
        level: clientLabel?.level02,
      })) ?? []),
      ...(discoverabilityResult?.level03?.map((levels3) => ({
        ...levels3,
        level: clientLabel?.level03,
      })) ?? []),
      ...(discoverabilityResult?.level04?.map((levels4) => ({
        ...levels4,
        level: clientLabel?.level04,
      })) ?? []),
    ];
    discoverabilityData = discoverabilityResult
      ? {
          top5Stakeholders:
            discoverabilityResult?.top5stakeholderL3Summary?.map((item) => ({
              ...item,
              level: clientLabel?.level03,
            })) ?? null,
          stakeholders: shgLevels
            ? shgLevels.map((stakehodler) => {
                const stakeholderData = {
                  stakehodlerId: stakehodler.id,
                  stakehodlerName: stakehodler.name,
                  level: stakehodler.level,
                };

                if (stakehodler.level === clientLabel?.level04) {
                  const enhancedData: any = { ...stakeholderData };

                  if ('programName' in stakehodler)
                    enhancedData.programName = stakehodler.programName;
                  if ('programId' in stakehodler) enhancedData.programId = stakehodler.programId;
                  if ('projectName' in stakehodler)
                    enhancedData.projectName = stakehodler.projectName;
                  if ('projectId' in stakehodler) enhancedData.projectId = stakehodler.projectId;

                  return enhancedData;
                }

                return stakeholderData;
              })
            : [],
          levels: clientLabel
            ? [
                {
                  id: `client-label-${Math.random()}`,
                  name: clientLabel?.level01,
                  level: Levels.Level01,
                },
                {
                  id: `client-label-${Math.random()}`,
                  name: clientLabel?.level02,
                  level: Levels.Level02,
                },
                {
                  id: `client-label-${Math.random()}`,
                  name: clientLabel?.level03,
                  level: Levels.Level03,
                },
                {
                  id: `client-label-${Math.random()}`,
                  name: clientLabel?.level04,
                  level: Levels.Level04,
                },
              ]
            : null,
        }
      : null;
  } else if (type === 'changeIntensity') {
    if (accessDimension === VaChatAccessDimension.PROJECT) {
      discoverabilityData = discoverabilityResult
        ? {
            top5Projects: discoverabilityResult?.top5ProjectsChangeIntensity ?? null,
            projects: discoverabilityResult?.projects
              ? discoverabilityResult.projects.map((project) => ({
                  projectId: project.id,
                  projectName: project.name,
                  programId: project.programId,
                  programName: project.programName,
                }))
              : [],
          }
        : null;
    }

    if (accessDimension === VaChatAccessDimension.PROGRAM) {
      discoverabilityData = discoverabilityResult
        ? {
            top5Programs: discoverabilityResult?.top5ProgramsChangeIntensity ?? null,
            programs: discoverabilityResult?.programs
              ? discoverabilityResult.programs.map((program) => ({
                  programId: program.id,
                  programName: program.name,
                }))
              : [],
          }
        : null;
    }

    if (accessDimension === VaChatAccessDimension.STAKEHOLDER) {
      const shgLevels = [
        ...(discoverabilityResult?.level01
          ? discoverabilityResult.level01.map((levels1) => ({
              ...levels1,
              level: clientLabel?.level01,
            }))
          : []),
        ...(discoverabilityResult?.level02
          ? discoverabilityResult.level02.map((levels2) => ({
              ...levels2,
              level: clientLabel?.level02,
            }))
          : []),
        ...(discoverabilityResult?.level03
          ? discoverabilityResult.level03.map((levels3) => ({
              ...levels3,
              level: clientLabel?.level03,
            }))
          : []),
        ...(discoverabilityResult?.level04
          ? discoverabilityResult.level04.map((levels4) => ({
              ...levels4,
              level: clientLabel?.level04,
              programName: levels4?.programName,
              programId: levels4?.programId,
              projectName: levels4?.projectName,
              projectId: levels4?.projectId,
            }))
          : []),
      ];
      discoverabilityData = discoverabilityResult
        ? {
            top5Stakeholders:
              discoverabilityResult?.top5stakeholderL3ChangeIntensity?.map((item) => ({
                ...item,
                level: clientLabel?.level03,
              })) ?? null,
            stakeholders: shgLevels
              ? shgLevels.map((stakehodler) => ({
                  stakehodlerId: stakehodler.id,
                  stakehodlerName: stakehodler.name,
                  level: stakehodler.level,
                  ...(stakehodler.level === clientLabel?.level04 && {
                    programName: stakehodler.programName,
                    projectName: stakehodler.projectName,
                    programId: stakehodler.programId,
                    projectId: stakehodler.projectId,
                  }),
                }))
              : [],
            levels: clientLabel
              ? [
                  {
                    id: `client-label-${Math.random()}`,
                    name: clientLabel?.level01,
                    level: Levels.Level01,
                  },
                  {
                    id: `client-label-${Math.random()}`,
                    name: clientLabel?.level02,
                    level: Levels.Level02,
                  },
                  {
                    id: `client-label-${Math.random()}`,
                    name: clientLabel?.level03,
                    level: Levels.Level03,
                  },
                  {
                    id: `client-label-${Math.random()}`,
                    name: clientLabel?.level04,
                    level: Levels.Level04,
                  },
                ]
              : null,
          }
        : null;
    }
  } else if (type === 'communication') {
    if (accessDimension === VaChatAccessDimension.PROJECT) {
      discoverabilityData = discoverabilityResult
        ? {
            top5Projects: discoverabilityResult?.top5ProjectsPlannedComms ?? null,
            projects: discoverabilityResult?.projects
              ? discoverabilityResult.projects.map((project) => ({
                  projectId: project.id,
                  projectName: project.name,
                  programId: project.programId,
                  programName: project.programName,
                }))
              : [],
          }
        : null;
    }

    if (accessDimension === VaChatAccessDimension.PROGRAM) {
      discoverabilityData = discoverabilityResult
        ? {
            top5Programs: discoverabilityResult?.top5ProgramsPlannedComms ?? null,
            programs: discoverabilityResult?.programs
              ? discoverabilityResult.programs.map((program) => ({
                  programId: program.id,
                  programName: program.name,
                }))
              : [],
          }
        : null;
    }

    if (accessDimension === VaChatAccessDimension.STAKEHOLDER) {
      const shgLevels = [
        ...(discoverabilityResult?.level01
          ? discoverabilityResult.level01.map((levels1) => ({
              ...levels1,
              level: clientLabel?.level01,
            }))
          : []),
        ...(discoverabilityResult?.level02
          ? discoverabilityResult.level02.map((levels2) => ({
              ...levels2,
              level: clientLabel?.level02,
            }))
          : []),
        ...(discoverabilityResult?.level03
          ? discoverabilityResult.level03.map((levels3) => ({
              ...levels3,
              level: clientLabel?.level03,
            }))
          : []),
        ...(discoverabilityResult?.level04
          ? discoverabilityResult.level04.map((levels4) => ({
              ...levels4,
              level: clientLabel?.level04,
            }))
          : []),
      ];
      discoverabilityData = discoverabilityResult
        ? {
            top5Stakeholders:
              discoverabilityResult?.top5stakeholderL3PlannedComms?.map((item) => ({
                ...item,
                level: clientLabel?.level03,
              })) ?? null,
            stakeholders: discoverabilityResult?.level04
              ? shgLevels
                ? shgLevels.map((stakehodler) => ({
                    stakehodlerId: stakehodler.id,
                    stakehodlerName: stakehodler.name,
                    level: stakehodler.level,
                    programId: stakehodler.programId,
                    programName: stakehodler.programName,
                    projectId: stakehodler.projectId,
                    projectName: stakehodler.projectName,
                  }))
                : []
              : shgLevels
                ? shgLevels.map((stakehodler) => ({
                    stakehodlerId: stakehodler.id,
                    stakehodlerName: stakehodler.name,
                    level: stakehodler.level,
                  }))
                : [],
            levels: clientLabel
              ? [
                  {
                    id: `client-label-${Math.random()}`,
                    name: clientLabel?.level01,
                    level: Levels.Level01,
                  },
                  {
                    id: `client-label-${Math.random()}`,
                    name: clientLabel?.level02,
                    level: Levels.Level02,
                  },
                  {
                    id: `client-label-${Math.random()}`,
                    name: clientLabel?.level03,
                    level: Levels.Level03,
                  },
                  {
                    id: `client-label-${Math.random()}`,
                    name: clientLabel?.level04,
                    level: Levels.Level04,
                  },
                ]
              : null,
          }
        : null;
    }
  } else if (type === 'comparison') {
    if (accessDimension === VaChatAccessDimension.STAKEHOLDER) {
      discoverabilityData = discoverabilityResult
        ? (() => {
            const projectList = discoverabilityResult?.projects
              ? discoverabilityResult?.projects?.map((project) => ({
                  projectId: project.id,
                  projectName: project.name,
                  programId: project.programId,
                  programName: project.programName,
                }))
              : [];
            return {
              projects: projectList,
              levels: clientLabel
                ? [
                    {
                      id: `client-label-${Math.random()}`,
                      name: clientLabel?.level01,
                      level: Levels.Level01,
                    },
                    {
                      id: `client-label-${Math.random()}`,
                      name: clientLabel?.level02,
                      level: Levels.Level02,
                    },
                    {
                      id: `client-label-${Math.random()}`,
                      name: clientLabel?.level03,
                      level: Levels.Level03,
                    },
                    {
                      id: `client-label-${Math.random()}`,
                      name: clientLabel?.level04,
                      level: Levels.Level04,
                    },
                  ]
                : null,
            };
          })()
        : null;
    }
  }

  return discoverabilityData;
}

function useVAChat(sessionId: string) {
  const { clientLabel } = useClientLabel();
  const { clientInfo } = useAuth();
  const clientUId = clientInfo?.clientId;
  const { isLoadingContent } = useSelector((state: TRootState) => state.cid);
  const { isWritingContent } = useSelector((state: TRootState) => state.cid);
  const { messages } = useSelector((state: TRootState) => state.va);

  // these messages are what the user sees
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isWriting, setIsWriting] = useState<boolean>(false);
  const [inputText, setInputText] = useState<string>('');

  const setMessages = (messageArray) => {
    dispatch(vaSetMessages(messageArray));
  };

  useEffect(() => {
    setIsLoading(isLoadingContent);
  }, [isLoadingContent]);

  useEffect(() => {
    setIsWriting(isWritingContent);
  }, [isWritingContent]);

  const sendMessage = async (
    q_id: string,
    message: string,
    messagesList: Array<UIChatMessage>,
    vaRequest?: VAChatRequest
  ) => {
    dispatch(setIsLoadingContent(true));

    let levellist = vaRequest?.level ? { level: vaRequest?.level || 0 } : {};
    let level =
      vaRequest?.queryCategory === DiscoverabilityCategory.KNOW_FEEL_DO ||
      vaRequest?.queryCategory === DiscoverabilityCategory.KEY_THEMES
        ? {
            ...levellist,
            programId: vaRequest?.programId,
            programName: vaRequest?.programName,
            projectId: vaRequest?.projectId,
            projectName: vaRequest?.projectName,
          }
        : levellist;

    const queryCategory =
      vaRequest?.queryCategory === DiscoverabilityCategory.KNOW_FEEL_DO
        ? DiscoverabilityCategory.AI_KNOW_FEEL_DO
        : vaRequest?.queryCategory === DiscoverabilityCategory.KEY_THEMES
          ? DiscoverabilityCategory.AI_KEY_THEMES
          : vaRequest?.queryCategory;

    const shapedVaRequest = vaRequest
      ? ({
          clientId: clientUId,
          accessDimension: vaRequest?.accessDimension || '',
          queryCategory: queryCategory || VaChatCategory.OPEN_CHAT,
          query: vaRequest?.query || message,
          dimensionId: vaRequest?.dimensionId,
          dimensionName: vaRequest?.dimensionName,
          pastPeriods: vaRequest?.pastPeriods,
          futurePeriods: vaRequest?.futurePeriods,
          ...level,
        } as VAChatRequest)
      : {
          clientId: clientUId,
          accessDimension: VaChatAccessDimension.ENTERPRISE,
          queryCategory: VaChatCategory.OPEN_CHAT,
          query: message,
        };

    shapedVaRequest.conversationSessionUId = sessionId;
    shapedVaRequest.conversationName = messagesList[1].content;
    shapedVaRequest.questionUId = q_id;

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const resp = await postFetcher(config.vaChatUrl, shapedVaRequest as any);

      dispatch(setIsLoadingContent(false));

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const responseMessage = {} as any;
      const requestContext: VAChatRequest = (shapedVaRequest.queryCategory = resp?.params_fe
        ? resp?.params_fe
        : shapedVaRequest);

      responseMessage.createdAt = new Date();
      responseMessage.content = resp?.text || '';
      responseMessage.visualization = resp?.visualization;
      responseMessage.recommendations = resp?.recommendations;
      responseMessage.recommendationText = resp?.recommendation_info_field;
      responseMessage.role = CHAT_ROLES.ASSISTANT;
      responseMessage.suggestedChatTopics = resp?.suggested_topics;
      responseMessage.accessDimension = requestContext.accessDimension;
      // if missing is true then , we ll have the params_Fe
      responseMessage.missing = resp?.missing ?? false;
      responseMessage.params_fe = resp?.params_fe ?? null;
      responseMessage.partialDiscoverability = resp?.discoverability ?? null;
      responseMessage.matches = resp?.matches ?? null;

      if (requestContext.queryCategory === VaChatCategory.CHANGE_INTENSITY) {
        responseMessage.groupName =
          requestContext.accessDimension === VaChatAccessDimension.STAKEHOLDER
            ? requestContext.dimensionName
            : null;
        responseMessage.widget = VaChatCategory.CHANGE_INTENSITY;
      } else if (
        // Comparison for stakeholder prioritization
        requestContext.accessDimension === VaChatAccessDimension.ENTERPRISE &&
        requestContext.queryCategory === VaChatCategory.STAKE_HOLDER_GROUP
      ) {
        responseMessage.widget = VaChatCategory.STAKE_HOLDER_GROUP;
      } else if (
        // Comparison for Communications
        requestContext.accessDimension === VaChatAccessDimension.ENTERPRISE &&
        requestContext.queryCategory === VaChatCategory.COMMUNICATIONS
      ) {
        responseMessage.widget = VaChatCategory.COMMUNICATIONS;
      } else if (
        // Comparision for Communication Stakeholder Group
        requestContext.accessDimension === VaChatAccessDimension.STAKEHOLDER &&
        requestContext.queryCategory === VaChatCategory.COMMUNICATIONS
      ) {
        responseMessage.widget = VaChatCategory.COMMS_STAKEHOLDER;
      } else if (
        // Comparison for Program Risk Profile prioritization
        (requestContext.accessDimension === VaChatAccessDimension.ENTERPRISE &&
          requestContext.queryCategory === VaChatCategory.PROGRAM_RISK) ||
        (requestContext.accessDimension === VaChatAccessDimension.PROGRAM &&
          requestContext.queryCategory === VaChatCategory.PROGRAM_RISK) ||
        (requestContext.accessDimension === VaChatAccessDimension.PROGRAM &&
          requestContext.queryCategory === VaChatCategory.PROJECT_RISK)
      ) {
        if (
          requestContext.accessDimension === VaChatAccessDimension.ENTERPRISE ||
          (requestContext.accessDimension === VaChatAccessDimension.PROGRAM &&
            requestContext.queryCategory === VaChatCategory.PROGRAM_RISK &&
            (requestContext.dimensionId === undefined || requestContext.dimensionId === null))
        )
          responseMessage.widget = VaChatCategory.PROGRAM_RISK;
        else if (requestContext.dimensionId) {
          if (
            // @ts-ignore
            requestContext.queryCategory === VaChatCategory.PROJECT_RISK ||
            (requestContext.queryCategory === VaChatCategory.PROGRAM_RISK &&
              requestContext.accessDimension === VaChatAccessDimension.PROGRAM)
          ) {
            responseMessage.widget = VaChatCategory.PROJECT_RISK;
          } else if (requestContext.queryCategory === VaChatCategory.PROGRAM_RISK) {
            responseMessage.widget = VaChatCategory.PROGRAM_RISK;
          }
        }
      } else if (
        // Comparison for Project Risk Profile prioritization
        (requestContext.accessDimension === VaChatAccessDimension.ENTERPRISE &&
          requestContext.queryCategory === VaChatCategory.PROJECT_RISK) ||
        (requestContext.accessDimension === VaChatAccessDimension.PROJECT &&
          requestContext.queryCategory === VaChatCategory.PROJECT_RISK)
      ) {
        responseMessage.widget = VaChatCategory.PROJECT_RISK;
      } else if (
        requestContext.accessDimension === VaChatAccessDimension.STAKEHOLDER &&
        requestContext.queryCategory === VaChatCategory.STAKE_HOLDER_GROUP
      ) {
        responseMessage.widget = VaChatCategory.STAKE_HOLDER_GROUP;
      }

      // if change intesnity data is an empty period list or a list of periods with null data for each change intensity, show no data message
      if (
        responseMessage.visualization?.dataset?.period &&
        (responseMessage.visualization?.dataset?.period?.length === 0 ||
          responseMessage.visualization?.dataset.period?.filter(
            (per) => !per.averageChangeIntensity && per.averageChangeIntensity !== 0 // detect all falsey values except zero
          )?.length)
      ) {
        responseMessage.emptyDataSet = true;
      }

      responseMessage.questionUID = q_id;
      messagesList.splice(messagesList.length - 1, 1, responseMessage);

      setMessages(messagesList);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(error);

      dispatch(setIsLoadingContent(false));

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const responseMessage = {} as any;
      responseMessage.createdAt = new Date();
      responseMessage.content = vaRequest?.query || message;
      responseMessage.role = CHAT_ROLES.ASSISTANT;
      responseMessage.hasError = true;
      responseMessage.errorCode = error.response?.status;
      setMessages([...messages, responseMessage]);
    }
  };

  const backendRequest = async (
    q_id: string,
    messagesList: Array<UIChatMessage>,
    vaRequest?: VAChatRequest,
    cardCategory?: DiscoverabilityCategory
  ) => {
    dispatch(setIsLoadingContent(true));

    try {
      const accessDimension = vaRequest?.accessDimension ?? VaChatAccessDimension.ENTERPRISE;
      const discoverabilityData = await fetchDiscoverability(
        accessDimension,
        clientUId,
        cardCategory,
        clientLabel
      );

      dispatch(setIsLoadingContent(false));

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const responseMessage = {} as any;
      responseMessage.createdAt = new Date();
      responseMessage.questionUID = q_id;
      responseMessage.role = CHAT_ROLES.ASSISTANT;
      responseMessage.content = '';
      responseMessage.accessDimension =
        vaRequest?.accessDimension ?? VaChatAccessDimension.ENTERPRISE;
      responseMessage.discoverability = cardCategory
        ? { cardCategory, ...discoverabilityData }
        : discoverabilityData;

      messagesList.splice(messagesList.length - 1, 1, responseMessage);
      setMessages(messagesList);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(error);
      dispatch(setIsLoadingContent(false));

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const responseMessage = {} as any;
      responseMessage.createdAt = new Date();
      responseMessage.content = vaRequest?.query || '';
      responseMessage.role = CHAT_ROLES.ASSISTANT;
      responseMessage.hasError = true;
      responseMessage.errorCode = error.response?.status ? error.statusCode : '';
      setMessages([...messages, responseMessage]);
    }
  };

  // this automatically sends a message as well by default
  const appendMessages = (m: UIChatMessage, doNotSendMessage?: boolean) => {
    const loadingMessage: UIChatMessage = {
      id: crypto.randomUUID(),
      content: '',
      role: CHAT_ROLES.ASSISTANT,
      createdAt: new Date(),
      animation: undefined,
    };
    setMessages([...messages, m, loadingMessage]);

    const copyOfState = [...messages];
    copyOfState.push(m);
    copyOfState.push({
      id: crypto.randomUUID(),
      content: '',
      role: CHAT_ROLES.ASSISTANT,
      createdAt: new Date(),
      animation: undefined,
    });
    if (!doNotSendMessage) {
      sendMessage(m.id, m.content, copyOfState, m.vaChatRequest);
    } else {
      backendRequest(m.id, copyOfState, m.vaChatRequest, m.cardCategory);
    }
  };

  const setCustomMessages = (customMessages: UIChatMessage[]) => {
    setMessages(customMessages);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const message: UIChatMessage = {
      id: crypto.randomUUID(),
      sessionId,
      createdAt: new Date(),
      content: inputText,
      role: CHAT_ROLES.USER,
    };
    appendMessages(message);
    setInputText('');
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    e.preventDefault();
    setInputText(e.target.value);
  };

  return {
    messages,

    setMessages: setCustomMessages,
    append: appendMessages,
    handleInputChange,
    handleSubmit,
    isLoading,
    isWriting,
  };
}

export default useVAChat;
