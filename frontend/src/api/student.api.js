import api from './axios';

export const studentApi = {
  /**
   * Fetch paginated/filtered student list.
   * The axios interceptor already unwraps response.data,
   * so the resolved value IS the JSON body ({ data, pagination }).
   */
  getStudents: async (params = {}) => {
    // Strip empty/null/undefined values to keep URLs clean
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, val]) => val !== undefined && val !== null && val !== ''
      )
    );
    return api.get('/v1/students', { params: cleanParams });
  },

  getFAStudents: async (faId, yearNumber, branchId) => {

    const response = await api.get(
        `/staff/fa/${faId}/students`,
        {
            params: {
                yearNumber,
                branchId
            }
        }
    );
    return response.data;
},

     getMyProfile: async () => {
    return api.get("/v1/students/me");
},

getMyAcademics: async () => {
    return api.get("/v1/students/me/academics");
}
,


submitChangeRequest: async (data) => {
    return api.post("/v1/students/me/change-requests", data);
},

getMyChangeRequests: async () => {
    return api.get("/v1/students/me/change-requests");
}

,

getChangeRequests: async (status = "PENDING") => {
    return api.get("/v1/students/change-requests", {
        params: status ? { status } : {},
    });
},

reviewChangeRequest: async (requestId, data) => {
    return api.patch(
        `/v1/students/change-requests/${requestId}/review`,
        data
    );
}

};
