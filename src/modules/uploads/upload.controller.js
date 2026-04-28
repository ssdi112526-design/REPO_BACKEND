const xlsx = require("xlsx");
const UploadBatch = require("./uploadBatch.model");
const RepoCase = require("../repoCases/repoCase.model");

const buildCaseCode = () =>
  `CASE-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

const normalizeHeader = (value = "") =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/\./g, "")
    .replace(/_/g, " ")
    .replace(/-/g, " ")
    .replace(/\//g, " ")
    .replace(/\s+/g, " ");

const cleanValue = (value) => {
  if (value === null || value === undefined) return "";
  return String(value).trim();
};

const upperValue = (value) => cleanValue(value).toUpperCase();

const numberLikeString = (value) => {
  if (value === null || value === undefined) return "";
  return String(value).replace(/\.0$/, "").trim();
};

const HEADER_ALIASES = {
  vehicleNumber: [
    "vehicle number",
    "vehicle no",
    "registration number",
    "registration numbers",
    "registration no",
    "reg no",
    "reg number",
    "rc number",
    "registration",
  ],
  customerName: [
    "customer name",
    "customer",
    "name",
    "applicant name",
    "borrower name",
  ],
  mobileNumber: [
    "mobile number",
    "mobile no",
    "phone",
    "phone number",
    "contact number",
    "contact no",
    "1st confirmer no",
    "1st confirmer number",
    "first confirmer no",
    "first confirmer number",
    "customer mobile",
    "customer mobile number",
  ],
  alternateMobileNumber: [
    "alternate mobile number",
    "alternate mobile no",
    "2nd confirmer no",
    "second confirmer no",
    "3rd confirmer no",
    "third confirmer no",
  ],
  loanAccountNumber: [
    "loan account number",
    "loan number",
    "loan no",
    "loan a c no",
    "loan ac no",
    "lan",
    "lan no",
    "agreement number",
    "agreement no",
  ],
  referenceNumber: [
    "reference number",
    "reference no",
    "ref number",
    "ref no",
  ],
  vehicleBrand: [
    "make",
    "brand",
    "vehicle brand",
  ],
  vehicleModel: [
    "model",
    "vehicle model",
  ],
  chassisNumber: [
    "chassis number",
    "chasis number",
    "chassis no",
    "chasis no",
  ],
  engineNumber: [
    "engine number",
    "engine no",
  ],
  emiAmount: [
    "emi",
    "emi amount",
  ],
  dueAmount: [
    "due amount",
    "due",
  ],
  totalOutstandingAmount: [
    "pos",
    "outstanding",
    "outstanding amount",
    "total outstanding amount",
  ],
  addressLine1: [
    "address",
    "address line 1",
    "customer address",
    "residence address",
    "full address",
  ],
  branchNameFromFile: [
    "branch",
    "branch name",
  ],
  bucket: [
    "bucket",
  ],
};

const findColumnKey = (row, aliases = []) => {
  const keys = Object.keys(row || {});
  for (const key of keys) {
    const normalizedKey = normalizeHeader(key);
    if (aliases.includes(normalizedKey)) {
      return key;
    }
  }
  return null;
};

const getValueByAliases = (row, aliases = [], transformer = cleanValue) => {
  const key = findColumnKey(row, aliases);
  if (!key) return "";
  return transformer(row[key]);
};

const normalizeRow = (row, selectedBranchName = "") => {
  const customerName = getValueByAliases(row, HEADER_ALIASES.customerName);
  const mobileNumber = getValueByAliases(row, HEADER_ALIASES.mobileNumber, numberLikeString);
  const alternateMobileNumber = getValueByAliases(
    row,
    HEADER_ALIASES.alternateMobileNumber,
    numberLikeString
  );
  const loanAccountNumber = getValueByAliases(
    row,
    HEADER_ALIASES.loanAccountNumber,
    numberLikeString
  );
  const referenceNumber = getValueByAliases(
    row,
    HEADER_ALIASES.referenceNumber,
    numberLikeString
  );
  const vehicleNumber = getValueByAliases(
    row,
    HEADER_ALIASES.vehicleNumber,
    upperValue
  );
  const chassisNumber = getValueByAliases(
    row,
    HEADER_ALIASES.chassisNumber,
    upperValue
  );
  const engineNumber = getValueByAliases(
    row,
    HEADER_ALIASES.engineNumber,
    upperValue
  );
  const vehicleBrand = getValueByAliases(row, HEADER_ALIASES.vehicleBrand);
  const vehicleModel = getValueByAliases(row, HEADER_ALIASES.vehicleModel);
  const emiAmountRaw = getValueByAliases(row, HEADER_ALIASES.emiAmount);
  const dueAmountRaw = getValueByAliases(row, HEADER_ALIASES.dueAmount);
  const totalOutstandingAmountRaw = getValueByAliases(
    row,
    HEADER_ALIASES.totalOutstandingAmount
  );
  const addressLine1 = getValueByAliases(row, HEADER_ALIASES.addressLine1);
  const branchNameFromFile = getValueByAliases(row, HEADER_ALIASES.branchNameFromFile);
  const bucket = getValueByAliases(row, HEADER_ALIASES.bucket);

  const emiAmount = emiAmountRaw ? Number(String(emiAmountRaw).replace(/,/g, "")) : 0;
  const dueAmount = dueAmountRaw ? Number(String(dueAmountRaw).replace(/,/g, "")) : 0;
  const totalOutstandingAmount = totalOutstandingAmountRaw
    ? Number(String(totalOutstandingAmountRaw).replace(/,/g, ""))
    : 0;

  return {
    customerName,
    mobileNumber,
    alternateMobileNumber,
    loanAccountNumber,
    referenceNumber,
    vehicleNumber,
    chassisNumber,
    engineNumber,
    vehicleBrand,
    vehicleModel,
    addressLine1,
    emiAmount: Number.isNaN(emiAmount) ? 0 : emiAmount,
    dueAmount: Number.isNaN(dueAmount) ? 0 : dueAmount,
    totalOutstandingAmount: Number.isNaN(totalOutstandingAmount) ? 0 : totalOutstandingAmount,
    bucket,
    branchNameFromFile,
    branchName: selectedBranchName || branchNameFromFile || "",
  };
};

const uploadRepoCases = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "File is required.",
      });
    }

    const bankName = cleanValue(req.body.bankName);
    const branchName = cleanValue(req.body.branchName);

    if (!bankName) {
      return res.status(400).json({
        success: false,
        message: "Bank name is required.",
      });
    }

    if (!branchName) {
      return res.status(400).json({
        success: false,
        message: "Branch name is required.",
      });
    }

    const workbook = xlsx.read(req.file.buffer, { type: "buffer" });

    if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Excel file has no sheets.",
      });
    }

    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    const rows = xlsx.utils.sheet_to_json(worksheet, {
      defval: "",
      raw: false,
    });

    if (!rows.length) {
      return res.status(400).json({
        success: false,
        message: "Excel sheet is empty.",
      });
    }

    const batch = await UploadBatch.create({
      companyId: req.user.companyId,
      fileName: req.file.originalname,
      totalRows: rows.length,
      uploadedBy: req.user.userId,
    });

    let successRows = 0;
    let failedRows = 0;
    let duplicateRows = 0;
    const failedDetails = [];

    for (let i = 0; i < rows.length; i += 1) {
      try {
        const rawRow = rows[i];
        const row = normalizeRow(rawRow, branchName);

        const hasCustomer = !!row.customerName;
        const hasLoan = !!row.loanAccountNumber;
        const hasVehicle = !!row.vehicleNumber;

        if (!hasCustomer || (!hasLoan && !hasVehicle)) {
          failedRows += 1;
          failedDetails.push({
            rowNumber: i + 2,
            reason:
              "Missing required fields. Need customer name and at least loan number or vehicle number.",
          });
          continue;
        }

        const duplicateQuery = {
          companyId: req.user.companyId,
          $or: [],
        };

        if (row.loanAccountNumber) {
          duplicateQuery.$or.push({
            loanAccountNumber: row.loanAccountNumber,
          });
        }

        if (row.vehicleNumber) {
          duplicateQuery.$or.push({
            vehicleNumber: row.vehicleNumber,
          });
        }

        if (row.chassisNumber) {
          duplicateQuery.$or.push({
            chassisNumber: row.chassisNumber,
          });
        }

        if (duplicateQuery.$or.length > 0) {
          const existing = await RepoCase.findOne(duplicateQuery);
          if (existing) {
            duplicateRows += 1;
            failedDetails.push({
              rowNumber: i + 2,
              reason: "Duplicate row. Loan number, vehicle number, or chassis number already exists.",
            });
            continue;
          }
        }

        const payload = {
          companyId: req.user.companyId,
          caseCode: buildCaseCode(),
          bankName,
          branchName,
          customerName: row.customerName,
          mobileNumber: row.mobileNumber,
          alternateMobileNumber: row.alternateMobileNumber,
          loanAccountNumber: row.loanAccountNumber,
          referenceNumber: row.referenceNumber,
          vehicleNumber: row.vehicleNumber,
          chassisNumber: row.chassisNumber,
          engineNumber: row.engineNumber,
          vehicleBrand: row.vehicleBrand,
          vehicleModel: row.vehicleModel,
          addressLine1: row.addressLine1,
          emiAmount: row.emiAmount,
          dueAmount: row.dueAmount,
          totalOutstandingAmount: row.totalOutstandingAmount,
          createdBy: req.user.userId,
          updatedBy: req.user.userId,
        };

        if (row.bucket) {
          payload.bucket = row.bucket;
        }

        await RepoCase.create(payload);
        successRows += 1;
      } catch (err) {
        failedRows += 1;
        failedDetails.push({
          rowNumber: i + 2,
          reason: err.message,
        });
      }
    }

    batch.successRows = successRows;
    batch.failedRows = failedRows;
    batch.duplicateRows = duplicateRows;
    batch.failedDetails = failedDetails;
    await batch.save();

    return res.json({
      success: true,
      message: "Upload processed successfully.",
      data: batch,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getUploads = async (req, res) => {
  try {
    const docs = await UploadBatch.find({
      companyId: req.user.companyId,
    })
      .populate("uploadedBy", "name email")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      data: docs,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getUploadById = async (req, res) => {
  try {
    const doc = await UploadBatch.findOne({
      _id: req.params.id,
      companyId: req.user.companyId,
    }).populate("uploadedBy", "name email");

    if (!doc) {
      return res.status(404).json({
        success: false,
        message: "Upload batch not found.",
      });
    }

    return res.json({
      success: true,
      data: doc,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  uploadRepoCases,
  getUploads,
  getUploadById,
};