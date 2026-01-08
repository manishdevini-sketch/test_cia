'use client';

// react
import { ReactNode, useEffect, useState } from 'react';
import { useIdleTimer } from 'react-idle-timer';

// next
import { useParams, usePathname } from 'next/navigation';
// import useIsMountedRef from 'src/hooks/useIsMountedRef';

// @mui
import { AppBar, Box, Drawer, Stack, alpha, useTheme } from '@mui/material';

// redux
import { useDispatch } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setIsSecondarySubNavbarVisible } from 'src/redux/slices/appState';
import { setIsChatOpen, setIsFabOpen } from 'src/redux/slices/cid';
import { setIsBulkUploadOpen } from 'src/redux/slices/common';
import { removeAllNotifications } from 'src/redux/slices/notification';
import {
  setCurrentPath,
  setIsOpenBanner,
  setIsOpenDetails,
  setTimeRemaining,
  setTopic,
} from 'src/redux/slices/projectNotification';
import { useSelector } from 'src/redux/store';

// hooks
import useAnalytics from 'src/hooks/backend/useAnalytics';
import useProgramsProjects from 'src/hooks/backend/useProgramsProjects';
import useProjectNotification from 'src/hooks/backend/useProjectNotification';
import useNotificationUpdate from 'src/hooks/backend/useNotificationUpdate';
import useAuth from 'src/hooks/useAuth';
import { useChatMetrics } from 'src/hooks/useChatMetrics';
import useNotification from 'src/hooks/useNotification';
import useProgram from 'src/hooks/backend/useProgram';
import useProject from 'src/hooks/backend/useProject';

// components
import PageMotion from '@/stories/components/Motion/PageMotion';
import { Notification, NotificationAlert } from '@/stories/components/Notification';
import { MegaMenuContent } from 'src/layouts/global/Header/MegaMenuContent';
import { Breadcrumbs } from '@/stories/components/BreadCrumbs';

// path
import { PATH_PAGE } from 'src/routes/paths';

// layouts
import ChatBox from 'src/layouts/global/ChatBot/ChatBox';
import ChatFab from 'src/layouts/global/ChatBot/ChatFab';
import ChatModal from 'src/layouts/global/ChatBot/ChatModal';
import MainNavbar from 'src/layouts/global/Header/MainNavbar';
import { NotificationRender } from 'src/layouts/global/Header/NotificationRender';
import ProgramSubNavbar from 'src/layouts/global/Header/ProgramSubNavbar';
import SubNavbar from 'src/layouts/global/Header/SubNavbar';

// framer
import { m } from 'framer-motion';

// auth
import { AppInsightsContext } from '@microsoft/applicationinsights-react-js';
import { idleTime, logout } from 'src/auth/msal';

// appinsights
import { reactPlugin } from 'src/services/AppInsightsServices';

// static
import { MotionHierarchy } from 'src/_cmp_static';

// idealTimer

// context
import { BulkUploadModalProvider } from 'src/contexts/BulkUploadModalContext';

// utils
import { formatDate } from 'src/utils/formatTime';
import useBulkUpload from 'src/hooks/backend/useBulkUploadV2';

type IGlobalLayout = {
  children: ReactNode;
};

export enum SCREEN_WIDTHS {
  XL = '1310px',
  LG = '1140px',
  MD = '900px',
}

export enum TOPIC {
  stakeholder = 'STAKEHOLDER',
  changeImpact = 'CHANGEIMPACT',
  communication = 'COMMUNICATION',
}

export enum STATUS {
  INPROGRESS = 'InProgress',
  SUCCESS = 'Completed',
  FAILED = 'Failed',
}

export enum TOPIC_NAMES {
  STAKEHOLDER = 'Stakeholder',
  CHANGEIMPACT = 'Change impacts',
  COMMUNICATION = 'Communications',
}

const NotificationBanner = ({ data, breakpointStyle, isOpenBanner, isOnlyUser, timeRemaining }) => {
  const dispatch = useDispatch();

  const handleBulkUploadOpen = (isBulkOpen: boolean) => {
    dispatch(setIsOpenDetails(true));
    dispatch(setIsBulkUploadOpen(isBulkOpen));
  };

  const handleOnClose = () => {
    dispatch(setIsOpenBanner(false));
    dispatch(setTopic(''));
    dispatch(setIsOpenDetails(false));
  };

  // eslint-disable-next-line consistent-return
  useEffect(() => {
    if (data?.status === STATUS.SUCCESS && data?.modifiedOn) {
      const now = Date.now();
      const modifiedTime = new Date(data.modifiedOn).getTime();
      const twentyFourHours = 24 * 60 * 60 * 1000;
      const timeRemainingLocal = twentyFourHours - (now - modifiedTime);

      dispatch(setTimeRemaining(timeRemainingLocal));

      if (timeRemainingLocal > 0) {
        const timeoutId = setTimeout(() => {
          dispatch(setIsOpenBanner(true));
        }, timeRemainingLocal);

        return () => clearTimeout(timeoutId);
      }

      dispatch(setIsOpenBanner(false));
    }
  }, [data?.status, data?.modifiedOn]);

  const getTopicName = (topic: TOPIC): string => {
    switch (topic) {
      case TOPIC.stakeholder:
        return TOPIC_NAMES.STAKEHOLDER;
      case TOPIC.changeImpact:
        return TOPIC_NAMES.CHANGEIMPACT;
      case TOPIC.communication:
        return TOPIC_NAMES.COMMUNICATION;
      default:
        return topic;
    }
  };

  if (data.status === STATUS.INPROGRESS) {
    return (
      <Notification
        key={crypto.randomUUID()}
        title={`${getTopicName(data.topic)} data updates requested by ${data.name} (${data.emailId}) via the 'Manage data' or file upload feature are currently being processed.`}
        state={NotificationAlert.INFO}
        description="You can view your project data during this time, but we recommend waiting until the updates are complete before making any changes."
        sx={{ paddingX: 0, borderRadius: 0 }}
        propSx={breakpointStyle}
      />
    );
  }

  if (data.status === STATUS.SUCCESS && timeRemaining > 0) {
    return (
      <Notification
        key={crypto.randomUUID()}
        title={`${getTopicName(data.topic)} data updates requested by ${data.name} (${data.emailId}) via the "Manage data" or file upload feature were successfully processed on ${formatDate(data.modifiedOn)}.`}
        state={NotificationAlert.SUCCESS}
        hasCloseIcon
        show={isOpenBanner}
        onClose={() => handleOnClose()}
        sx={{ paddingX: 0, borderRadius: 0 }}
        propSx={breakpointStyle}
      />
    );
  }
  if (data.status === STATUS.FAILED && isOnlyUser) {
    return (
      <Notification
        key={crypto.randomUUID()}
        title={`Your ${getTopicName(data.topic).toLowerCase()} data updates could not be processed at this time. Please select "See details" for more information on the error(s) and re-upload the file if needed.`}
        state={NotificationAlert.ALERT}
        hasButton
        buttonText={`See details`}
        hasCloseIcon
        show={isOpenBanner}
        onClose={() => handleOnClose()}
        onButtonClick={() => handleBulkUploadOpen(true)}
        sx={{ paddingX: 0, borderRadius: 0 }}
        propSx={breakpointStyle}
      />
    );
  }
  return null;
};

export default function GlobalLayout({ children }: IGlobalLayout) {
  const handleLogout = () => {
    logout();
  };

  // Uncomment the following lines if you want to embed the RUM script
  // const isMountedRef = useIsMountedRef();
  // useEffect(() => {
  //   if (isMountedRef.current) {
  //     // Embed the RUM script dynamically
  //     const embedRUMScript = () => {
  //       const script = document.createElement('script');
  //       script.async = true;
  //       // Define the bootstrap script logic
  //       script.innerHTML = `
  //     (function (n, v, s, x, z) {
  //       x = window.GzRUM = {
  //         q: [],
  //         n: n,
  //         v: v,
  //         s: s,
  //         config: {
  //           genwizid: '${config.rumGenwizid}',
  //           applicationName: '${config.rumApplicationName}',
  //           applicationversion: '${config.rumApplicationversion}',
  //           enviornment: '${config.rumEnviornment}',
  //           tenant: '${config.rumTenant}',
  //         },
  //       };
  //       window[n] = function (c, p) {
  //         x.q.push({ c: c, p: p });
  //       };
  //       z = document.createElement('script');
  //       z.async = true;
  //       z.src = s;
  //       document.head.insertBefore(z, document.head.getElementsByTagName('script')[0]);
  //     })('gzRum', '1.1.0', '${config.rumScriptURL}');`;
  //       document.head.appendChild(script);
  //       // Cleanup function to remove the script if the component unmounts
  //       return () => {
  //         document.head.removeChild(script);
  //       };
  //     };
  //     embedRUMScript();
  //   }
  // }, [isMountedRef]);

  useIdleTimer({
    timeout: 1000 * 60 * idleTime,
    onIdle: handleLogout,
    debounce: 500,
  });

  const currentRoute = usePathname() ?? '';
  const theme = useTheme();
  const dispatch = useDispatch();

  const { trackCustomEvent } = useAnalytics();

  const { chatBoxRef, chatFabRef, chatPromptRef, setDisplayChatModal } = useChatMetrics();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const isFabOpen = useSelector((state: TRootState) => state.cid.isFabOpen);
  const isChatOpen = useSelector((state: TRootState) => state.cid.isChatOpen);
  const isSecondarySubNavbarVisible = useSelector(
    (state: TRootState) => state.appState.isSecondarySubNavbarVisible
  );
  const { isOpenBanner, timeRemaining } = useSelector(
    (state: TRootState) => state.projectNotification
  );
  const { isBulkUploadOpen } = useSelector((state: TRootState) => state.common);
  const { programsProjects } = useProgramsProjects();

  const { currentPath } = useSelector((state: TRootState) => state.projectNotification);

  const { clientInfo } = useAuth();
  const userInfoUId = clientInfo?.userInfoUId;

  const params = useParams();
  const activeProgramId =
    typeof params?.programId !== undefined ? (params?.programId as string) : '';
  const activeProjectId =
    typeof params?.projectId !== undefined ? (params?.projectId as string) : '';

  const programSubNavBar = [`${PATH_PAGE.cmpMyPrograms}/${activeProgramId}`];
  const subNavBar = [`${PATH_PAGE.cmpMyPrograms}/${activeProgramId}${PATH_PAGE.cmpMyProjects}/`];
  const isSubNavbarVisible = subNavBar.some((route) => currentRoute.startsWith(route));

  const { program, isLoadingProgram, isValidatingProgram } = useProgram(activeProgramId);
  const { project, isLoadingProject, isValidatingProject } = useProject(activeProjectId);

  // show the program subnavbar only if the project-level subnav is not visible
  // and if the user role provides access
  const isProgramSubNavbarVisible =
    !isSubNavbarVisible && programSubNavBar.some((route) => currentRoute.startsWith(route));

  const isProgramNavbarVisibleOnly =
    !isProgramSubNavbarVisible && !isSubNavbarVisible && !isDrawerOpen;

  useEffect(() => {
    if (isSubNavbarVisible || isProgramSubNavbarVisible) {
      dispatch(setIsSecondarySubNavbarVisible(!isScrolled));
    } else if (isSecondarySubNavbarVisible) {
      dispatch(setIsSecondarySubNavbarVisible(false));
    }
  }, [isSubNavbarVisible, isProgramSubNavbarVisible, isScrolled]);

  const [chatBot] = useState(
    <ChatBox setDisplayChatModal={setDisplayChatModal} ref={chatBoxRef} />
  );

  const [isChatInitialized, setIsChatInitialized] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 1);
    };
    const handleMouseDown = (e) => {
      const chatRef = chatBoxRef.current as HTMLDivElement | null;
      const target: Node | null = e.target as Node;

      if (isChatOpen && (!chatRef || !target || !chatRef.contains(target))) {
        // Close chat when user clicks outside chat box
        // have to discuss        setDisplayChatModal(true);
      }
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousedown', handleMouseDown);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, [isChatOpen]);

  useEffect(() => {
    if (isChatOpen || isFabOpen) {
      setShowTooltip(true);
      setIsChatInitialized(true);
    }
  }, [isChatOpen, isFabOpen]);

  // Remove all notifications when navigating to other page
  useEffect(() => {
    dispatch(removeAllNotifications());
  }, [currentRoute]);

  useEffect(() => {
    const handleRefresh = (event) => {
      if (
        (event.key === 'r' || event.key === 'R') &&
        (event.ctrlKey || event.metaKey) &&
        !event.shiftKey
      ) {
        localStorage.removeItem('redux-va');
      }
    };

    document.addEventListener('keydown', handleRefresh);
    return () => {
      document.removeEventListener('keydown', handleRefresh);
    };
  }, []);

  const toggleDrawer = () => {
    setIsDrawerOpen((prevVal) => !prevVal);
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
  };

  const { notificationData } = useNotification();
  const { breakpointStyle, projectNotification } = useProjectNotification();

  const { message } = useNotificationUpdate(
    projectNotification,
    projectNotification?.fileProcessingDetailId,
    projectNotification?.projectId,
    projectNotification?.topic
  );
  const { updateFileStatus } = useBulkUpload(
    activeProgramId,
    activeProjectId,
    projectNotification?.topic || ''
  );

  useEffect(() => {
    if (projectNotification?.status === STATUS.SUCCESS && !isBulkUploadOpen) {
      updateFileStatus({
        fileStatus: 'Seen',
        fileProcessingDetailId: projectNotification?.fileProcessingDetailId,
        selectedTopic: projectNotification?.topic,
      });
    }
  }, [projectNotification]);

  const breadcrumbLinks = [
    {
      name: 'Programs overview',
      href: `${PATH_PAGE.cmpMyPrograms}`,
    },
    {
      name: isLoadingProgram || isValidatingProgram ? '...' : program?.title,
      href: `${PATH_PAGE.cmpMyPrograms}/${activeProgramId}`,
    },
  ];

  if (currentRoute.includes(activeProjectId)) {
    if (
      currentRoute.includes(PATH_PAGE.cmpStakeholderAnalysis) ||
      currentRoute.includes(PATH_PAGE.changeImpactsAnalysis) ||
      currentRoute.includes(PATH_PAGE.cmpCommunications)
    ) {
      breadcrumbLinks.push({
        name: `Project: ${isLoadingProject || isValidatingProject ? '...' : project?.title}`,
        href: `${PATH_PAGE.cmpMyPrograms}/${activeProgramId}${PATH_PAGE.cmpMyProjects}/${activeProjectId}`,
      });
    } else {
      breadcrumbLinks.push({
        name: `Project: ${isLoadingProject || isValidatingProject ? '...' : project?.title}`,
        href: '',
      });
    }
  }

  if (currentRoute.includes(PATH_PAGE.cmpStakeholderAnalysis)) {
    breadcrumbLinks.push({
      name: 'Stakeholder analysis',
      href: '',
    });
  }
  if (currentRoute.includes(PATH_PAGE.changeImpactsAnalysis)) {
    breadcrumbLinks.push({
      name: 'Change impacts',
      href: '',
    });
  }
  if (currentRoute.includes(PATH_PAGE.cmpCommunications)) {
    breadcrumbLinks.push({
      name: 'Communications',
      href: '',
    });
  }

  const hiddentRoutes = [
    PATH_PAGE.ciDetail,
    PATH_PAGE.stakeholderDetail,
    PATH_PAGE.communicationDetail,
  ];

  useEffect(() => {
    dispatch(setCurrentPath(currentRoute));
  }, []);

  useEffect(() => {
    if (projectNotification?.status === STATUS.SUCCESS && currentPath !== currentRoute) {
      dispatch(setIsOpenBanner(false));
    }
  }, [currentRoute]);

  return (
    <AppInsightsContext.Provider value={reactPlugin}>
      <BulkUploadModalProvider>
        <PageMotion id="main-navbar" index={MotionHierarchy.LAYOUT_CONTAINER} disabledScrollMotion>
          <Stack
            direction={'column'}
            sx={{
              position: 'fixed',
              width: '100%',
              zIndex: 998,
            }}
            component={m.div}
            initial={{ y: 0 }}
            transition={{ duration: 0.1 }}
          >
            <AppBar
              elevation={0}
              sx={{
                display: isProgramNavbarVisibleOnly
                  ? 'inline-block'
                  : isScrolled
                    ? 'none'
                    : 'inline-block',
                background: theme.palette.grey[0],
                backdropFilter: 'blur(15px)',
                height: 80,
                position: 'relative',
                zIndex: 2,
                boxShadow:
                  !isSubNavbarVisible && !isProgramSubNavbarVisible && !isDrawerOpen
                    ? `0px 8px 10px 0px ${alpha(theme.palette.common.black, 0.1)}`
                    : 'none',
              }}
            >
              <MainNavbar
                sx={breakpointStyle}
                toggleDrawer={toggleDrawer}
                handleDrawerClose={handleDrawerClose}
                isDrawerOpen={isDrawerOpen}
              />
              {!isSubNavbarVisible && !isProgramSubNavbarVisible && notificationData !== null && (
                <NotificationRender />
              )}
            </AppBar>
            {isProgramSubNavbarVisible && !isDrawerOpen && (
              <AppBar
                sx={{
                  position: 'relative',
                  backgroundColor: theme.palette.cmp.greyShades[200],
                  zIndex: 1,
                  boxShadow: isProgramSubNavbarVisible
                    ? `0px 8px 10px 0px ${alpha(theme.palette.common.black, 0.1)}`
                    : '',
                }}
              >
                <ProgramSubNavbar
                  programs={programsProjects}
                  currentRoute={currentRoute}
                  programId={activeProgramId}
                  sx={breakpointStyle}
                />
                {notificationData !== null && <NotificationRender />}
              </AppBar>
            )}
            {isSubNavbarVisible && !isDrawerOpen && (
              <AppBar
                sx={{
                  position: 'relative',
                  backgroundColor: theme.palette.cmp.greyShades[200],
                  zIndex: 1,
                  boxShadow:
                    isSubNavbarVisible && !isOpenBanner
                      ? `0px 8px 10px 0px ${alpha(theme.palette.common.black, 0.1)}`
                      : 'none',
                }}
              >
                <SubNavbar
                  currentRoute={currentRoute}
                  programId={activeProgramId}
                  projectId={activeProjectId}
                  sx={breakpointStyle}
                />
                {isSubNavbarVisible && notificationData !== null && <NotificationRender />}
              </AppBar>
            )}

            {projectNotification &&
            isOpenBanner &&
            !isDrawerOpen &&
            !isBulkUploadOpen &&
            projectNotification?.projectId &&
            projectNotification?.projectId === activeProjectId ? (
              <Stack
                direction="column"
                sx={{
                  background: theme.newPalette.common.white,
                }}
              >
                <Box
                  sx={{ boxShadow: `0px 8px 10px 0px ${alpha(theme.palette.common.black, 0.1)}` }}
                >
                  <NotificationBanner
                    data={projectNotification}
                    breakpointStyle={breakpointStyle}
                    isOpenBanner={isOpenBanner}
                    timeRemaining={timeRemaining}
                    isOnlyUser={projectNotification?.createdBy === userInfoUId}
                  />
                </Box>
                {!hiddentRoutes.some((route) => currentRoute.includes(route)) && (
                  <Breadcrumbs
                    links={breadcrumbLinks}
                    sx={{
                      padding: theme.spacing(6.5, 0, 8, 0),
                      mb: 0,
                      ...breakpointStyle,
                    }}
                  />
                )}
              </Stack>
            ) : null}
          </Stack>
        </PageMotion>
        <PageMotion id="mega-menu" index={MotionHierarchy.MAIN_NAVBAR}>
          <Drawer
            open={isDrawerOpen}
            onClose={toggleDrawer}
            anchor="top"
            sx={{ zIndex: 3 }}
            transitionDuration={500}
          >
            <MegaMenuContent
              handleClose={handleDrawerClose}
              isDrawerOpen={isDrawerOpen}
              setIsDrawerOpen={setIsDrawerOpen}
              currentRoute={currentRoute}
              sx={breakpointStyle}
            />
          </Drawer>
        </PageMotion>
        <Box
          sx={{
            ...breakpointStyle,
            paddingTop:
              isSubNavbarVisible || isProgramSubNavbarVisible
                ? theme.spacing(10)
                : theme.spacing(0),
          }}
        >
          {children}

          {isChatInitialized && chatBot}
          {!isFabOpen && (
            <ChatFab
              ref={chatFabRef}
              hideTooltip={showTooltip}
              onClick={() => {
                setIsChatInitialized(true);
                if (isDrawerOpen) {
                  setIsDrawerOpen(false);
                }
                dispatch(setIsChatOpen(true));
                trackCustomEvent('CID Chat | CHAT_OPEN_MAIN');
              }}
            />
          )}
          {isFabOpen && (
            <ChatModal
              isOpen
              ref={chatPromptRef}
              onClick={() => {
                setIsChatInitialized(true);
                dispatch(setIsFabOpen(false));
                dispatch(setIsChatOpen(true));
                trackCustomEvent('CID Chat | CHAT_OPEN_CORBIS');
              }}
            />
          )}
        </Box>
      </BulkUploadModalProvider>
    </AppInsightsContext.Provider>
  );
}
