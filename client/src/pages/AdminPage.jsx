// src/pages/AdminPage.jsx
import React, { useState, useMemo } from "react";
import {
  Admin,
  Resource,
  List,
  Datagrid,
  TextField,
  NumberField,
  EmailField,
  EditButton,
  DeleteButton,
  Edit,
  SimpleForm,
  TextInput,
  NumberInput,
  Create,
  Show,
  SimpleShowLayout,
  SelectInput,
  ShowButton,
  Layout,
  AppBar,
} from "react-admin";
import restProvider from "ra-data-simple-rest";
import { createTheme } from "@mui/material/styles";
import IconButton from "@mui/material/IconButton";
import Box from "@mui/material/Box";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";

// Primary color
const PRIMARY = "#ff6c6b";

// Function to build theme depending on mode
const buildTheme = (mode = "light") =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: PRIMARY,
        contrastText: "#fff",
      },
      background: {
        default: mode === "light" ? "#fdfdfd" : "#0f1115",
        paper: mode === "light" ? "#ffffff" : "#121316",
      },
      text: {
        primary: mode === "light" ? "#222" : "#eaeaea",
      },
    },
    typography: {
      fontFamily: "Inter, sans-serif",
    },
    components: {
      MuiAppBar: {
        styleOverrides: {
          colorPrimary: {
            background:
              mode === "light"
                ? "linear-gradient(135deg, #ff6c6b, #e85a58)"
                : "linear-gradient(135deg, #2b2b2b, #161616)",
            boxShadow:
              mode === "light"
                ? "0 6px 18px rgba(255,108,107,0.18)"
                : "0 6px 18px rgba(0,0,0,0.6)",
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            textTransform: "none",
            fontWeight: 600,
            padding: "8px 14px",
          },
          containedPrimary: {
            background: "linear-gradient(135deg, #ff6c6b, #ff9b9a)",
            boxShadow: "0 6px 16px rgba(255,108,107,0.25)",
            "&:hover": {
              background: "linear-gradient(135deg, #e85a58, #ff8686)",
              transform: "translateY(-2px)",
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 700,
            color: PRIMARY,
            background: mode === "light" ? "#fff4f4" : "#1a1a1a",
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            ...(mode === "light"
              ? { boxShadow: "0 6px 18px rgba(0,0,0,0.06)" }
              : { boxShadow: "0 6px 18px rgba(0,0,0,0.6)" }),
          },
        },
      },
    },
  });

// Custom AppBar with theme toggle button (will sit top-right)
const CustomAppBar = ({ toggleTheme, themeMode, ...props }) => (
  <AppBar {...props}>
    <Box sx={{ display: "flex", alignItems: "center", width: "100%" }}>
      <Box sx={{ flex: 1 }} /> {/* keep title center as default */}
      <IconButton
        color="inherit"
        onClick={toggleTheme}
        aria-label="Toggle light/dark"
        title={themeMode === "light" ? "Switch to dark" : "Switch to light"}
        sx={{
          width: 40,
          height: 40,
          ml: 1,
          borderRadius: "10px",
          background:
            themeMode === "light"
              ? "rgba(255,255,255,0.08)"
              : "rgba(255,255,255,0.04)",
        }}
      >
        {themeMode === "light" ? <Brightness4Icon /> : <Brightness7Icon />}
      </IconButton>
    </Box>
  </AppBar>
);

// Custom Layout to inject our AppBar (so toggle shows)
const CustomLayout = (props) => <Layout {...props} appBar={props.appBar} />;

// ================== BOOKS CRUD ==================
const BookList = (props) => (
  <List {...props}>
    <Datagrid rowClick="edit">
      <TextField source="id" />
      <TextField source="title" />
      <NumberField source="price" />
      <TextField source="author" />
      <EditButton />
      <DeleteButton />
    </Datagrid>
  </List>
);

const BookEdit = (props) => (
  <Edit {...props}>
    <SimpleForm>
      <TextInput source="title" />
      <NumberInput source="price" />
      <TextInput source="author" />
    </SimpleForm>
  </Edit>
);

const BookCreate = (props) => (
  <Create {...props}>
    <SimpleForm>
      <TextInput source="title" />
      <NumberInput source="price" />
      <TextInput source="author" />
    </SimpleForm>
  </Create>
);

// ================== ORDERS ==================
const OrderList = (props) => (
  <List {...props}>
    <Datagrid>
      <TextField source="id" />
      <TextField source="userId" />
      <TextField source="status" />
      <NumberField source="total" />
      <ShowButton />
      <EditButton />
    </Datagrid>
  </List>
);

const OrderShow = (props) => (
  <Show {...props}>
    <SimpleShowLayout>
      <TextField source="id" />
      <TextField source="userId" />
      <TextField source="status" />
      <NumberField source="total" />
    </SimpleShowLayout>
  </Show>
);

const OrderEdit = (props) => (
  <Edit {...props}>
    <SimpleForm>
      <SelectInput
        source="status"
        choices={[
          { id: "pending", name: "Pending" },
          { id: "shipped", name: "Shipped" },
          { id: "completed", name: "Completed" },
          { id: "cancelled", name: "Cancelled" },
        ]}
      />
    </SimpleForm>
  </Edit>
);

// ================== USERS CRUD ==================
const UserList = (props) => (
  <List {...props}>
    <Datagrid>
      <TextField source="id" />
      <TextField source="username" />
      <EmailField source="email" />
      <TextField source="role" />
      <EditButton />
      <DeleteButton />
    </Datagrid>
  </List>
);

const UserEdit = (props) => (
  <Edit {...props}>
    <SimpleForm>
      <TextInput source="username" />
      <TextInput source="email" />
      <SelectInput
        source="role"
        choices={[
          { id: "admin", name: "Admin" },
          { id: "customer", name: "Customer" },
        ]}
      />
    </SimpleForm>
  </Edit>
);

const UserCreate = (props) => (
  <Create {...props}>
    <SimpleForm>
      <TextInput source="username" />
      <TextInput source="email" />
      <TextInput source="password" type="password" />
      <SelectInput
        source="role"
        choices={[
          { id: "admin", name: "Admin" },
          { id: "customer", name: "Customer" },
        ]}
      />
    </SimpleForm>
  </Create>
);

// ================== MAIN ADMIN ==================
const AdminPage = () => {
  const [mode, setMode] = useState("light"); // 'light' or 'dark'
  const theme = useMemo(() => buildTheme(mode), [mode]);

  const toggleTheme = () => setMode((m) => (m === "light" ? "dark" : "light"));

  // Compose a small wrapper AppBar that has access to `toggleTheme` and `mode`
  const MyAppBar = (props) => (
    <CustomAppBar {...props} toggleTheme={toggleTheme} themeMode={mode} />
  );

  // Pass our custom layout (inject MyAppBar via layout prop)
  const MyLayout = (props) => <CustomLayout {...props} appBar={MyAppBar} />;

  return (
    <Admin
      dataProvider={restProvider("http://localhost:5000/api")}
      theme={theme}
      layout={MyLayout}
    >
      <Resource name="books" list={BookList} edit={BookEdit} create={BookCreate} />
      <Resource name="orders" list={OrderList} show={OrderShow} edit={OrderEdit} />
      <Resource name="users" list={UserList} edit={UserEdit} create={UserCreate} />
    </Admin>
  );
};

export default AdminPage;
